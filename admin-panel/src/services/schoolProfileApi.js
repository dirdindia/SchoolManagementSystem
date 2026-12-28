import api from './api';

export async function fetchSchoolProfile() {
  const { data } = await api.get('/school-profile');
  return data.data;
}

export async function saveSchoolProfile(profileData) {
  const { _id, singletonKey, createdAt, updatedAt, updatedBy, ...cleanPayload } = profileData;
  const { data } = await api.put('/school-profile', cleanPayload);
  return data;
}

export async function resetSchoolProfileToDefault() {
  const { data } = await api.post('/school-profile/reset');
  return data;
}
