import { makeEndpoint, parametersBuilder } from "@zodios/core";
import { z } from "zod";
import { loginPayloadSchema, forgotPasswordPayloadSchema, resetPasswordPayloadSchema, mediaUploadPayloadSchema, userDataSchema, playerLoginCodeRequestSchema, playerLoginCodeVerifySchema } from "./schema";

const loginApi = makeEndpoint({
  alias: "login",
  method: "post",
  path: "/auth/login",
  parameters: parametersBuilder().addBody(loginPayloadSchema).build(),
  response: z.object({
    token: z.string(),
  }),
});

const playerLoginCodeRequestApi = makeEndpoint({
  alias: "requestPlayerLoginCode",
  method: "post",
  path: "/auth/player/request-code",
  parameters: parametersBuilder().addBody(playerLoginCodeRequestSchema).build(),
  response: z.object({ message: z.string() }),
});

const playerLoginCodeVerifyApi = makeEndpoint({
  alias: "verifyPlayerLoginCode",
  method: "post",
  path: "/auth/player/verify-code",
  parameters: parametersBuilder().addBody(playerLoginCodeVerifySchema).build(),
  response: z.object({ token: z.string() }),
});

const forgotPasswordApi = makeEndpoint({
  alias: "forgotPassword",
  method: "post",
  path: "/auth/forgot-password",
  parameters: parametersBuilder().addBody(forgotPasswordPayloadSchema).build(),
  response: z.object({
    message: z.string(),
  }),
});

const resetPasswordApi = makeEndpoint({
  alias: "resetPassword",
  method: "post",
  path: "/auth/reset-password",
  parameters: parametersBuilder().addBody(resetPasswordPayloadSchema).build(),
  response: z.object({
    message: z.string(),
  }),
});

const userDataApi = makeEndpoint({
  alias: "userData",
  method: "get",
  path: `/user/get`,
  response: z
    .object({
      data: userDataSchema
    })
});

const mediaUploadApi = makeEndpoint({
  alias: "mediaUpload",
  method: "post",
  path: "/gallery/upload",
  requestFormat:"form-data",
  parameters: parametersBuilder().addBody(
    mediaUploadPayloadSchema
  ).build(),
  response: z.object({
    imageUrl: z.string(),
  }),
});
const mediaUploadPublicApi = makeEndpoint({
  alias: "mediaUploadPublic",
  method: "post",
  path: "/gallery/upload/public",
  requestFormat:"form-data",
  parameters: parametersBuilder().addBody(
    mediaUploadPayloadSchema
  ).build(),
  response: z.object({
    imageUrl: z.string(),
  }),
});

export const endpoints = {
  loginApi,
  playerLoginCodeRequestApi,
  playerLoginCodeVerifyApi,
  forgotPasswordApi,
  resetPasswordApi,
  userDataApi,
  mediaUploadApi,
  mediaUploadPublicApi
};
