// src/modules/applications/apis/TinValidationApi.js

import axiosInstance from 'utils/axios';

const TIN_REGEX = /^\d{10}$/;
const SUCCESS_ERROR_CODES = new Set(['0', 'E000']);

const VALID_REGISTRATION_STATUSES = new Set([
  'ACTIVE',
  'REGISTERED'
]);
const safeString = (value) => String(value ?? '').trim();

const firstAvailable = (...values) =>
  values.find(
    (value) =>
      value !== null &&
      value !== undefined &&
      safeString(value) !== ''
  );

const normalizeTaxpayerType = (record = {}) => {
  const rawType = safeString(
    firstAvailable(
      record.taxpayerType,
      record.taxpayer_type,
      record.registrationType,
      record.registration_type,
      record.personType,
      record.entityType
    )
  ).toUpperCase();

  if (
    rawType === 'NOIN' ||
    rawType.includes('NON INDIVIDUAL') ||
    rawType.includes('NON_INDIVIDUAL') ||
    rawType.includes('COMPANY') ||
    rawType.includes('BUSINESS') ||
    rawType.includes('ORGANISATION') ||
    rawType.includes('ORGANIZATION')
  ) {
    return 'NOIN';
  }

  if (
    rawType === 'INDI' ||
    rawType.includes('INDIVIDUAL') ||
    rawType.includes('PERSON')
  ) {
    return 'INDI';
  }

  // Reliable fallback where the endpoint omits taxpayerType.
  if (safeString(record.brn)) return 'NOIN';
  if (safeString(record.nin)) return 'INDI';

  return '';
};

const normalizeTinRecord = (record = {}, requestedTin) => {
  const taxpayerType = normalizeTaxpayerType(record);

  const taxpayerName = safeString(
    firstAvailable(
      record.taxpayerName,
      record.taxpayer_name,
      record.registeredName,
      record.registered_name,
      record.legalName,
      record.legal_name,
      record.businessName,
      record.business_name,
      record.buildName,
      record.tradeName,
      record.tradingName,
      record.contactPerson
    )
  );

  const mobileNumber = safeString(
    firstAvailable(
      record.mobileNumber,
      record.mobile_number,
      record.contactNumber,
      record.contact_number,
      record.phoneNumber,
      record.phone_number,
      record.telephone
    )
  );

  const taxpayerEmail = safeString(
    firstAvailable(
      record.taxpayerEmail,
      record.taxpayer_email,
      record.emailAddress,
      record.email_address,
      record.email
    )
  );

  const registrationStatus = safeString(
    firstAvailable(
      record.registrationStatus,
      record.registration_status,
      record.taxpayerStatus,
      record.taxpayer_status
    )
  ).toUpperCase();

  return {
    ...record,

    // Canonical fields expected by SupplierImporterStep.
    tin: safeString(record.tin) || requestedTin,
    taxpayerType,
    taxpayerName,
    mobileNumber,
    taxpayerEmail,
    registrationStatus,

    brn: safeString(record.brn),
    nin: safeString(record.nin),

    contactPerson: safeString(record.contactPerson),
    contactNumber: mobileNumber,

    businessName: safeString(record.businessName),
    district: safeString(record.district),
    county: safeString(record.county),
    country: safeString(record.country)
  };
};

async function getTinDetails(tin, signal) {
  const normalizedTin = safeString(tin);

  if (!TIN_REGEX.test(normalizedTin)) {
    throw new Error('TIN must be exactly 10 digits.');
  }

  try {
    const response = await axiosInstance.get(
      '/utility/taxpayer_details',
      {
        params: {
          tin: normalizedTin
        },
        signal
      }
    );

    /*
     * Expected response:
     *
     * {
     *   timestamp,
     *   status: 200,
     *   message: "Success",
     *   data: {
     *     tin,
     *     errorCode: "E000",
     *     registrationStatus: "REGISTERED",
     *     taxpayerName: "..."
     *   }
     * }
     */
    const envelope = response?.data ?? response;

    const responseStatus = Number(envelope?.status);

    if (
      Number.isFinite(responseStatus) &&
      (responseStatus < 200 || responseStatus >= 300)
    ) {
      throw new Error(
        envelope?.errorDescription ||
          envelope?.message ||
          'TIN validation failed.'
      );
    }

    const taxpayerRecord =
      envelope?.data ??
      envelope?.payload ??
      envelope?.result ??
      envelope;

    if (
      !taxpayerRecord ||
      typeof taxpayerRecord !== 'object' ||
      Array.isArray(taxpayerRecord)
    ) {
      throw new Error('TIN validation returned no taxpayer details.');
    }

    /*
     * Your endpoint returns errorCode inside data, not necessarily
     * on the outer response envelope.
     *
     * E000 is a successful response code.
     */
    const taxpayerErrorCode = safeString(
      taxpayerRecord?.errorCode ?? envelope?.errorCode
    ).toUpperCase();

    if (
      taxpayerErrorCode &&
      !SUCCESS_ERROR_CODES.has(taxpayerErrorCode)
    ) {
      throw new Error(
        taxpayerRecord?.errorDescription ||
          envelope?.errorDescription ||
          envelope?.message ||
          `TIN validation failed with code ${taxpayerErrorCode}.`
      );
    }

    const normalizedRecord = normalizeTinRecord(
      taxpayerRecord,
      normalizedTin
    );

    /*
     * Confirm that the response belongs to the requested TIN.
     */
    if (!normalizedRecord.tin) {
      throw new Error(
        'TIN validation returned an invalid taxpayer record.'
      );
    }

    if (normalizedRecord.tin !== normalizedTin) {
      throw new Error(
        'The returned taxpayer record does not match the requested TIN.'
      );
    }

    /*
     * A successful TIN validation must return the registered
     * taxpayer name.
     */
    if (!safeString(normalizedRecord.taxpayerName)) {
      throw new Error(
        'The TIN exists, but no registered taxpayer name was returned.'
      );
    }

    /*
     * REGISTERED and ACTIVE are both valid taxpayer statuses.
     */
    const registrationStatus = safeString(
      normalizedRecord.registrationStatus
    ).toUpperCase();

    if (
      registrationStatus &&
      !VALID_REGISTRATION_STATUSES.has(registrationStatus)
    ) {
      throw new Error(
        `TIN status is ${registrationStatus.toLowerCase()}. Please contact URA.`
      );
    }

    if (import.meta.env.DEV) {
      console.groupCollapsed(
        `[TinValidationApi] TIN validated: ${normalizedTin}`
      );
      console.log('Response envelope:', envelope);
      console.log('Taxpayer record:', taxpayerRecord);
      console.log('Normalized taxpayer:', normalizedRecord);
      console.groupEnd();
    }

    return normalizedRecord;
  } catch (error) {
    if (
      error?.name === 'CanceledError' ||
      error?.name === 'AbortError' ||
      error?.code === 'ERR_CANCELED'
    ) {
      throw error;
    }

    console.error('[TinValidationApi] TIN validation failed:', {
      tin: normalizedTin,
      message: error?.message,
      status: error?.response?.status,
      response: error?.response?.data,
      url: error?.config?.url
    });

    const apiMessage =
      error?.response?.data?.data?.errorDescription ||
      error?.response?.data?.errorDescription ||
      error?.response?.data?.message ||
      error?.response?.data?.error ||
      error?.message;

    throw new Error(
      apiMessage ||
        'TIN validation failed. Please try again or contact URA.'
    );
  }
}

export default {
  getTinDetails
};