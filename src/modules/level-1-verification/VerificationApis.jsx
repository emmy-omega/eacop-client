/* ─────────────────────────────────────────────────────────
   src/apis/VerificationApis.js
   – aggregate-paging helpers for verification workflow
   – adjust the URL prefix if your backend differs
   ───────────────────────────────────────────────────────── */
import axiosInstance from 'utils/axios';

/* ---------- fetch ALL pages, return one array ---------- */
export const getAllApplications = async (params = {}, signal) => {
    /* default window the backend is happy with */
    const size = params.size ?? 20;
    let page = params.page ?? 0;

    const out = [];

    // keep pulling pages until the server sends back an empty “data” array
    /* eslint-disable no-await-in-loop */
    for (; ;) {
        const res = await axiosInstance.get('/applications/all', {
            params: { ...params, page, size },
            signal
        });

        const chunk = Array.isArray(res.data?.data) ? res.data.data : [];
        out.push(...chunk);

        if (chunk.length < size) break; // last page reached
        page += 1;
    }

    return out;
};
/* ------------------------------------------------------- */

export const getApplicationByRef = async (referenceNo, signal) => {
    const list = await getAllApplications({}, signal);

    const item = list.find(
        (a) => a.referenceNo?.toString() === referenceNo?.toString()
    );

    if (!item) throw new Error('Application not found');
    return item;
};

/* “approve” / “reject” — implement to match your real API */
export const approveApplication = (referenceNo, rows, signal) =>
    axiosInstance.post(`/applications/${referenceNo}/approve`, rows, { signal });

export const rejectApplication = (referenceNo, reason, rows, signal) =>
    axiosInstance.post(
        `/applications/${referenceNo}/reject`,
        { reason, rows },
        { signal }
    );
