import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { setCredentials, setUser } from "../../state/auth/authSlice";
import type { User } from "../authApi/authApi";
import type { RootState } from "../../state/store";

export type RegisterRequest = {
  email: string;
  password: string;
  designation: string;
  phoneNo: string;
  location: string;
  ownedDevices?: string[];
};

type RegisterResponse = {
  status: boolean;
  statusCode: number;
  message: string;
  data?: {
    user: User;
    token?: string;
  };
  details?: string;
  meta?: {
    error: {
      code: string;
      message: string;
      details: string;
    };
  };
};

type GenericResponse = {
  status: boolean;
  statusCode: number;
  message: string;
  data: string;
};

type UpdateResponse = {
  status: boolean;
  statusCode: number;
  message: string;
  data?: User;
};

export const userApi = createApi({
  reducerPath: "userApi",
  baseQuery: fetchBaseQuery({
    baseUrl: import.meta.env.VITE_API_URL,
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.token;
      if (token) {
        headers.set("Authorization", `Bearer ${token}`);
      }
      return headers;
    },
  }),
  endpoints: (builder) => ({
    signup: builder.mutation<RegisterResponse, RegisterRequest>({
      query: (body) => ({
        url: "user/create",
        method: "POST",
        body: body,
      }),
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          if (data.status && data?.data?.user && data?.data?.token) {
            dispatch(
              setCredentials({
                token: data?.data?.token,
                user: data?.data?.user,
              })
            );
          }
        } catch (err) {
          console.error("Signup error:", err);
        }
      },
    }),
    payment: builder.query<GenericResponse, void>({
      query: () => "user/payment",
    }),
    checkEmail: builder.query<GenericResponse, string>({
      query: (email) => `user/check-email?email=${email}`,
    }),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    updateUser: builder.mutation<UpdateResponse, any>({
      query: (body) => ({
        url: "user/update",
        method: "PUT",
        body: body,
      }),
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          if (data.status && data?.data) {
            dispatch(
              setUser({
                user: data?.data,
              })
            );
          }
        } catch (err) {
          console.error("Signup error:", err);
        }
      },
    }),
  }),
});

export const {
  useSignupMutation,
  useLazyPaymentQuery,
  useLazyCheckEmailQuery,
  useUpdateUserMutation,
} = userApi;
