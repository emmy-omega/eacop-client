// project-imports
import { Gender } from 'config';
import mockData, { range } from 'utils/mock-data';

const newPerson = (index) => {
  const tempData = mockData(index);
  const statusCode = tempData.number.status(0, 2);
  let status;
  switch (statusCode) {
    case 2:
      status = 'Complicated';
      break;
    case 1:
      status = 'Relationship';
      break;
    case 0:
    default:
      status = 'Single';
      break;
  }

  const orderStatusCode = tempData.number.status(0, 7);
  let orderStatus;
  switch (orderStatusCode) {
    case 7:
      orderStatus = 'Refunded';
      break;
    case 6:
      orderStatus = 'Completed';
      break;
    case 5:
      orderStatus = 'Delivered';
      break;
    case 4:
      orderStatus = 'Dispatched';
      break;
    case 3:
      orderStatus = 'Cancelled';
      break;
    case 2:
      orderStatus = 'Shipped';
      break;
    case 1:
      orderStatus = 'Processing';
      break;
    case 0:
    default:
      orderStatus = 'Pending';
      break;
  }

  const firstName = tempData.name.first;
  const lastName = tempData.name.last;

  const deptNo = tempData.number.status(0, 10);
  let department;
  switch (deptNo) {
    case 9:
      department = 'TA';
      break;
    case 8:
      department = 'HR';
      break;
    case 7:
      department = 'LSBA';
      break;
    case 6:
      department = 'ITID';
      break;
    case 5:
      department = 'CGO';
      break;
    case 4:
      department = 'TID';
      break;
    case 3:
      department = 'IA';
      break;
    case 2:
      department = 'DT';
      break;
    case 1:
      department = 'CUSTOMS';
      break;
    case 0:
      department = 'BRUH';
      break;
    default:
      status = 'NO DEPT';
      break;
  }

  const coiStatusNo = tempData.number.status(0, 2);
  let coiStatus;
  switch (coiStatusNo) {
    case 2:
      coiStatus = 'Conflicted';
      break;
    case 1:
      coiStatus = 'Not Conflicted';
      break;
    case 0:
      coiStatus = 'Not Declared';
      break;
    default:
      coiStatus = 'Not Declared';
      break;
  }

  const responseNo = tempData.number.status(0, 2);
  let responseStatus;
  switch (responseNo) {
    case 2:
      responseStatus = 'Completed';
      break;
    case 1:
      responseStatus = 'Ongoing';
      break;
    case 0:
      responseStatus = 'Pending';
      break;
    default:
      responseStatus = 'Pending';
      break;
  }

  return {
    id: index,
    firstName,
    lastName,
    fullName: firstName + ' ' + lastName,
    email: tempData.email,
    age: tempData.number.age,
    gender: tempData.number.status(0, 1) === 1 ? Gender.FEMALE : Gender.MALE,
    role: tempData.role,
    visits: tempData.number.amount,
    progress: tempData.number.percentage,
    status,
    orderStatus,
    contact: tempData.contact,
    country: tempData.address.country,
    address: tempData.address.full,
    fatherName: tempData.name.full,
    about: tempData.text.sentence,
    avatar: tempData.number.status(1, 10),
    skills: tempData.skill,
    time: tempData.time,
    date: new Date().toISOString().split('T')[0], // Generates a valid date string
    department,
    coiStatus,
    responseStatus
  };
};

export default function makeData(...lens) {
  const makeDataLevel = (depth = 0) => {
    const len = lens[depth];
    return range(len).map((d, index) => ({
      ...newPerson(index + 1),
      subRows: lens[depth + 1] ? makeDataLevel(depth + 1) : undefined
    }));
  };

  return makeDataLevel();
}
