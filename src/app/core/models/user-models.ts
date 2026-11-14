export interface UserDetails {
  phoneNumber: string | null;
  address: string | null;
  dob: string | null;
  pictureUrl: string | null;
}

export interface User {
  id: number;
  email: string;
  role: string;
  lastName: string;
  firstName: string;
  details: UserDetails;
}

export interface GetUserResponse {
  data: User;
  meta: {
    name: string;
    description: string;
    website: string;
    location: string;
    email: string;
  };
}

export interface EditProfileRequest {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  address: string;
  pictureUrl: string;
  dateOfBirth: string;
}

export interface EditProfileResponse {
  data: number;
  meta: {
    name: string;
    description: string;
    website: string;
    location: string;
    email: string;
  };
}


