export interface RegisterModel {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

export interface RegisterResponse {
  data: string;
  meta: {
    name: string;
    description: string;
    website: string;
    location: string;
    email: string;
  };
}
