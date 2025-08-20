import noHelmetIcon from '../Assets/No-Helmet.png';
import noParkingIcon from '../Assets/No-Parking.png';
import tripleriding from '../Assets/triplenew.png';
import wrongside from '../Assets/wrongside.png';

export const VIOLATION_CATEGORIES = [
  {
    title: 'Common',
    data: [
      { id: '8', label: 'No helmet', iconSource: noHelmetIcon },
      { id: '9', label: 'Triple riding', iconSource: tripleriding },
      { id: '22', label: 'No Parking', iconSource: noParkingIcon },
      { id: '10', label: 'Wrong side', iconSource: wrongside },
    ]
  },
  {
    title: 'Driving & Rider Behavior',
    data: [
      { id: '1', label: 'Invalid license' },
      { id: '2', label: 'Minor driving' },
      { id: '3', label: 'Dangerous driving' },
      { id: '4', label: 'Drunk driving' },
      { id: '5', label: 'Overspeeding' },
      { id: '6', label: 'Using mobile phone' },
      { id: '7', label: 'No seat belt' },
      { id: '8', label: 'No helmet', iconSource: noHelmetIcon },
      { id: '9', label: 'Triple riding', iconSource: tripleriding },
      { id: '10', label: 'Wrong side', iconSource: wrongside },
    ]
  },
  {
    title: 'Traffic Signal & Lane',
    data: [
      { id: '11', label: 'Red light jump' },
      { id: '12', label: 'Lane discipline violation' },
      { id: '13', label: 'Blocking intersection/zebra crossing' },
      { id: '14', label: 'Disobeying traffic police' },
      { id: '15', label: 'Prohibited U-turn' },
    ]
  },
  {
    title: 'Vehicle Condition & Registration',
    data: [
      { id: '16', label: 'No registration certificate (RC)' },
      { id: '17', label: 'Expired vehicle insurance' },
      { id: '18', label: 'No pollution certificate' },
      { id: '19', label: 'Defective/fancy number plate' },
      { id: '20', label: 'No fitness certificate' },
      { id: '21', label: 'Unauthorized horns/lights' },
    ]
  },
  {
    title: 'Parking',
    data: [
      { id: '22', label: 'No Parking', iconSource: noParkingIcon },
      { id: '23', label: 'Obstructive parking' },
      { id: '24', label: 'Double parking' },
    ]
  },
  {
    title: 'Overloading & Commercial',
    data: [
      { id: '25', label: 'Overloading goods/passengers' },
      { id: '26', label: 'Invalid permit' },
      { id: '27', label: 'Improper display of HSRP' },
      { id: '28', label: 'Using private vehicle for commercial use' },
    ]
  },
  {
    title: 'Documentation',
    data: [
      { id: '29', label: 'Not carrying DL/RC/Insurance/PUC' },
      { id: '30', label: 'Fake documents' },
    ]
  },
  {
    title: 'Noise & Emission',
    data: [
      { id: '31', label: 'Emission beyond permissible limits' },
      { id: '32', label: 'Modified silencers' },
    ]
  },
  {
    title: 'Miscellaneous',
    data: [
      { id: '33', label: 'Obstructing emergency vehicle' },
      { id: '34', label: 'Driving without lights at night' },
      { id: '35', label: 'Towing resistance or escape' },
      { id: '36', label: 'Racing or speed trials without permission' },
    ]
  }
];

// Flattened array of all violation types for easy lookup
export const ALL_VIOLATION_TYPES = VIOLATION_CATEGORIES.reduce((acc, category) => {
  return acc.concat(category.data);
}, []);

// Legacy violation types for backward compatibility with existing data
export const LEGACY_VIOLATION_MAPPING = {
  'No helmet': '8',
  'Wrong way': '10', 
  'No parking': '22',
  'Triple riding': '9',
};

// Function to get violation by ID
export const getViolationById = (id) => {
  return ALL_VIOLATION_TYPES.find(violation => violation.id === id);
};

// Function to get violation by label
export const getViolationByLabel = (label) => {
  return ALL_VIOLATION_TYPES.find(violation => violation.label === label);
};

// Function to convert legacy labels to new IDs
export const convertLegacyToId = (label) => {
  return LEGACY_VIOLATION_MAPPING[label] || null;
};
