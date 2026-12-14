
import { Zodios } from "@zodios/core";
import { endpoints } from "./endpoints";
import { ZodiosHooks } from "@zodios/react";
import { createAxiosInstance } from "@/utils/axios";
import { clientEnv } from "@/env";
export { endpoints };


export const adminApiClient = new Zodios(
  clientEnv.API_BASE_URL,
  [
    endpoints.loginApi,
    endpoints.playerLoginCodeRequestApi,
    endpoints.playerLoginCodeVerifyApi,
    endpoints.forgotPasswordApi,
    endpoints.resetPasswordApi,
    endpoints.userDataApi,
    endpoints.mediaUploadApi,
    endpoints.mediaUploadPublicApi,
  ],
  { validate: true, axiosInstance: createAxiosInstance() },
);

export const adminApiHooks = new ZodiosHooks("login", adminApiClient);
