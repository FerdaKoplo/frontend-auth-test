type ISODateString = string;

export type USER_TYPE = {
  id: string;
  email: string;
  role: "user" | "admin";
  createdAt?: ISODateString;
  updatedAt?: ISODateString;
};
