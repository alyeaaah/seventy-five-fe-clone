import ThemeSwitcher from "@/components/ThemeSwitcher";
import { FormInput } from "@/components/Base/Form";
import Button from "@/components/Base/Button";
import clsx from "clsx";
import { useSetAtom } from "jotai";
import { paths } from "@/router/paths";
import { Controller, FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginPayload, loginPayloadSchema } from "./api/schema";
import { adminApiClient, adminApiHooks } from "./api";
import { accessTokenAtom, userAtom } from "@/utils/store";
import { IconLogo } from "@/assets/images/icons";
import { Illustration } from "@/assets/images/illustrations/illustrations";
import { useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import Confirmation, { AlertProps } from "@/components/Modal/Confirmation";
import { useRouteParams } from "typesafe-routes/react-router";
import { Modal, message } from "antd";
import Lucide from "@/components/Base/Lucide";

function Main() {
  const setUser = useSetAtom(userAtom);
  const setToken = useSetAtom(accessTokenAtom);
  const navigate = useNavigate();
  const handleViolation = (error: any) => {
    if (error?.code !== "PLAYER_VIOLATION" && error?.response?.data?.code !== "PLAYER_VIOLATION") return false;
    setIsCodeModalOpen(false);
    message.error("You have been violating our rules. Contact our team if you feel you have not violated our rules.", 10);
    navigate(paths.landingPage);
    return true;
  };
  const { mutate: actionLoginApi, isPending: isLoading } = adminApiHooks.useLogin();
  const { mutate: requestPlayerCode, isPending: isRequestingCode } = adminApiHooks.useRequestPlayerLoginCode();
  const { mutate: verifyPlayerCode, isPending: isVerifyingCode } = adminApiHooks.useVerifyPlayerLoginCode();
  const { mutate: sendPasswordReset, isPending: isSendingPasswordReset } = adminApiHooks.useForgotPassword();
  const { redirect } = useRouteParams(paths.login);

  const [modalAlert, setModalAlert] = useState<AlertProps>({
    open: false,
    onClose: () => { },
    icon: "CheckCircle",
    title: "",
    description: "",
    buttons: [],
    size: "md",
    dismissable: true,
  });
  const [isCodeModalOpen, setIsCodeModalOpen] = useState(false);
  const [isPasswordResetModalOpen, setIsPasswordResetModalOpen] = useState(false);
  const [modalEmail, setModalEmail] = useState("");
  const [loginCode, setLoginCode] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [resendCountdown, setResendCountdown] = useState(0);
  const resendCount = useRef(0);

  useEffect(() => {
    if (resendCountdown <= 0) return;

    const timer = window.setTimeout(() => setResendCountdown(seconds => seconds - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [resendCountdown]);

  const methods = useForm({
    defaultValues: {
      username: "",
      password: "",
    },
    resolver: zodResolver(loginPayloadSchema),
    mode: "onChange",
  });

  const goLogin = (values: loginPayload) => {
    actionLoginApi(values, {
      onSuccess: async (e) => {
        setToken(e.token);
        adminApiClient.get("/user/get").then((res) => {
          setUser(res.data);

          if (redirect) {
            navigate(redirect);
            return;
          }
          if (res.data.role == "admin") {
            navigate(paths.administrator.dashboard);
          }
          if (res.data.role == "player") {
            navigate(paths.player.home);
          }
        }).catch((e) => {
          console.error("Failed to fetch user data:", e);
        });
      },
      onError: (e) => {
        if (handleViolation(e)) return;
        setModalAlert({
          ...modalAlert,
          title: "Login Failed",
          description: e.message,
          open: true,
          icon: "MailWarning",
          variant: "warning",
          onClose: () => {
            setModalAlert({ ...modalAlert, open: false })
            navigate(paths.landingPage);
          },
          buttons: [
            {
              label: "Cancel",
              variant: "outline-secondary",
              onClick: () => {
                setModalAlert({ ...modalAlert, open: false })
                // window.location.reload();
              }
            },
            {
              label: "Back to Home",
              variant: "primary",
              onClick: () => {
                setModalAlert({ ...modalAlert, open: false })
                navigate(paths.landingPage);
              }
            }
          ]
        })
      },
    });
  }
  const showLoginError = (message: string) => setModalAlert({
    ...modalAlert, title: "Login Failed", description: message, open: true, icon: "MailWarning", variant: "warning",
    onClose: () => setModalAlert(current => ({ ...current, open: false })),
    buttons: [{ label: "Close", variant: "outline-secondary", onClick: () => setModalAlert(current => ({ ...current, open: false })) }],
  });
  const onRequestCode = () => {
    const email = modalEmail.trim();
    if (!/^\S+@\S+\.\S+$/.test(email)) return showLoginError("Enter a valid email address.");
    requestPlayerCode({ email }, {
      onSuccess: () => {
        setCodeSent(true);
        setLoginCode("");
        setResendCountdown(resendCount.current === 0 ? 30 : 60);
        resendCount.current += 1;
      },
      onError: (error: any) => { if (!handleViolation(error)) showLoginError(error?.message || "Could not request a sign-in code."); },
    });
  };
  const onVerifyCode = () => {
    if (!/^\d{6}$/.test(loginCode)) return showLoginError("Enter the six-digit code sent to your email.");
    verifyPlayerCode({ email: modalEmail.trim(), code: loginCode }, {
      onSuccess: (response) => {
        setToken(response.token);
        adminApiClient.get("/user/get").then(result => {
          setUser(result.data);
          const target = redirect || paths.player.home;
          setIsCodeModalOpen(false);
          navigate(target);
        }).catch(() => showLoginError("Signed in, but we could not load your player profile."));
      },
      onError: (error: any) => { if (!handleViolation(error)) showLoginError(error?.message || "The sign-in code is invalid or expired."); },
    });
  };
  const onSendPasswordReset = () => {
    const email = modalEmail.trim();
    if (!/^\S+@\S+\.\S+$/.test(email)) return showLoginError("Enter a valid email address.");
    sendPasswordReset({ email }, {
      onSuccess: result => {
        setIsPasswordResetModalOpen(false);
        setModalAlert({
          ...modalAlert, title: "Password reset requested", description: result.message, open: true, icon: "MailCheck", variant: "success",
          onClose: () => setModalAlert(current => ({ ...current, open: false })),
          buttons: [{ label: "Back to login", variant: "primary", onClick: () => setModalAlert(current => ({ ...current, open: false })) }],
        });
      },
      onError: (error: any) => showLoginError(error?.message || "Could not request a password reset."),
    });
  };
  return (
    <>
      <div
        className={clsx([
          "relative min-h-dvh w-screen overflow-x-hidden bg-primary dark:bg-darkmode-800 xl:h-screen xl:overflow-hidden xl:bg-white xl:dark:bg-darkmode-600",
          "before:hidden before:xl:block before:content-[''] before:w-[57%] before:-mt-[28%] before:-mb-[16%] before:-ml-[13%] before:absolute before:inset-y-0 before:left-0 before:transform before:rotate-[-4.5deg] before:bg-primary/20 before:rounded-[100%] before:dark:bg-darkmode-400",
          "after:hidden after:xl:block after:content-[''] after:w-[57%] after:-mt-[20%] after:-mb-[13%] after:-ml-[13%] after:absolute after:inset-y-0 after:left-0 after:transform after:rotate-[-4.5deg] after:bg-primary after:rounded-[100%] after:dark:bg-darkmode-700",
        ])}
      >
        <ThemeSwitcher />
        <div className="relative z-10 mx-auto w-full max-w-none sm:px-10 xl:max-w-screen-xl">
          <div className="block grid-cols-2 gap-4 xl:grid">
            {/* BEGIN: Login Info */}
            <div className="flex-col hidden min-h-screen xl:flex">
              <a href={paths.landingPage} className="flex items-center pt-5 -intro-x">
                <IconLogo className="w-16 h-12 text-white" />
                <span className="ml-3 text-lg text-white"> Seventy Five </span>
              </a>
              <div className="my-auto">
                <div
                  className="w-1/2 -intro-x"
                >
                  <Illustration className="w-full h-full" />
                </div>
                <div className="mt-10 text-4xl font-medium leading-tight text-white -intro-x">
                  A few more clicks to <br />
                  sign in to your account.
                </div>
                <div className="mt-5 text-lg text-white -intro-x text-opacity-70 dark:text-slate-400">
                  Manage all your tennis club in one place
                </div>
              </div>
            </div>
            {/* END: Login Info */}
            {/* BEGIN: Login Form */}
            <div className="flex min-h-dvh w-full py-5 xl:h-auto xl:min-h-0 xl:py-0 xl:my-0">
              <div className="w-full px-2 py-8  my-auto bg-white mx-2 sm:mx-auto rounded-md shadow-md xl:ml-20 dark:bg-darkmode-600 xl:bg-transparent sm:px-8 xl:p-0 xl:shadow-none sm:w-3/4 lg:w-2/4 xl:w-auto">
                <h2 className="text-2xl font-bold text-center intro-x xl:text-3xl xl:text-left">
                  Sign In
                </h2>
                <div className="mt-2 text-center intro-x text-slate-400 xl:hidden">
                  A few more clicks to sign in to your account. Manage all your
                  tennis club in one place
                </div>
                <FormProvider {...methods}>
                  <form onSubmit={methods.handleSubmit(goLogin)}>
                    <div className="mt-8 intro-x">
                      <Controller
                        name="username"
                        control={methods.control}
                        render={({ field, fieldState }) => {
                          return (
                            <FormInput
                              type="email"
                              onChange={field.onChange}
                              autoComplete="email"
                              className="block px-4 py-3 intro-x min-w-full xl:min-w-[350px]"
                              placeholder="Email"
                              name="username"
                            />
                          );
                        }}
                      />
                      <Controller
                        name="password"
                        control={methods.control}
                        render={({ field, fieldState }) => {
                          return (
                            <div className="relative mt-4 intro-x">
                              <FormInput
                                type={showPassword ? "text" : "password"}
                                onChange={field.onChange}
                                className="block px-4 py-3 pr-12 min-w-full xl:min-w-[350px]"
                                placeholder="Password"
                                autoComplete="current-password"
                                name="password"
                              />
                              <button type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(current => !current)} className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-slate-400 hover:text-primary">
                                <Lucide icon={showPassword ? "EyeOff" : "Eye"} className="h-5 w-5" />
                              </button>
                            </div>
                          );
                        }}
                      />
                    </div>
                    <div className="mt-4 flex items-center justify-between gap-3 text-sm"><button type="button" className="text-primary hover:underline" onClick={() => { const email = methods.getValues("username"); if (email) setModalEmail(email); setIsPasswordResetModalOpen(true); }}>Forgot password?</button><button type="button" className="text-primary hover:underline" onClick={() => { const email = methods.getValues("username"); if (email) setModalEmail(email); setLoginCode(""); setCodeSent(false); setIsCodeModalOpen(true); }}>Login with code</button></div>
                    <div className="mt-5 text-center intro-x xl:mt-8 xl:text-left">
                      <Button
                        variant="primary"
                        className="w-full px-4 py-3 align-top xl:w-32 xl:mr-3"
                        onClick={methods.handleSubmit(goLogin)}
                        disabled={isLoading}
                        type="submit"
                      >
                        {isLoading ? "Loading.." : "Login"}

                      </Button>
                      <Button
                        variant="outline-secondary"
                        className="w-full px-4 py-3 mt-3 align-top xl:w-32 xl:mt-0"
                        onClick={() => navigate(paths.register({}).$)}
                      >
                        Register
                      </Button>
                    </div>
                  </form>
                </FormProvider>
                <div className="mt-10 text-center intro-x xl:mt-24 text-slate-600 dark:text-slate-500 xl:text-left">
                  By signin up, you agree to our{" "}
                  <a className="text-primary dark:text-slate-200" href="">
                    Terms and Conditions
                  </a>{" "}
                  &{" "}
                  <a className="text-primary dark:text-slate-200" href="">
                    Privacy Policy
                  </a>
                </div>
              </div>
            </div>
            {/* END: Login Form */}
          </div>
        </div>
      </div>
      <Modal title="Login with email code" open={isCodeModalOpen} onCancel={() => setIsCodeModalOpen(false)} footer={null} destroyOnClose>
        <div className="space-y-4 pt-2">
          <p className="text-sm text-slate-500">We’ll send a six-digit sign-in code to your player email.</p>
          <FormInput type="email" autoComplete="email" placeholder="Email" value={modalEmail} onChange={event => setModalEmail(event.target.value)} />
          {codeSent && <FormInput type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={6} className="tracking-[0.5em] text-center" placeholder="Six-digit code" value={loginCode} onChange={event => setLoginCode(event.target.value.replace(/\D/g, "").slice(0, 6))} />}
          <div className="flex justify-end gap-2">
            {!codeSent ? <Button variant="primary" onClick={onRequestCode} disabled={isRequestingCode}>{isRequestingCode ? "Sending…" : "Send code"}</Button> : <><Button variant="outline-secondary" onClick={onRequestCode} disabled={isRequestingCode || resendCountdown > 0}>{isRequestingCode ? "Sending…" : resendCountdown > 0 ? `Resend code in ${resendCountdown}s` : "Resend code"}</Button><Button variant="primary" onClick={onVerifyCode} disabled={isVerifyingCode || loginCode.length !== 6}>{isVerifyingCode ? "Verifying…" : "Verify and sign in"}</Button></>}
          </div>
        </div>
      </Modal>
      <Modal title="Reset your password" open={isPasswordResetModalOpen} onCancel={() => setIsPasswordResetModalOpen(false)} footer={null} destroyOnClose>
        <div className="space-y-4 pt-2"><p className="text-sm text-slate-500">Enter your account email and we’ll send password reset instructions if an account matches.</p><FormInput type="email" autoComplete="email" placeholder="Email" value={modalEmail} onChange={event => setModalEmail(event.target.value)} /><div className="flex justify-end gap-2"><Button variant="outline-secondary" onClick={() => setIsPasswordResetModalOpen(false)}>Cancel</Button><Button variant="primary" onClick={onSendPasswordReset} disabled={isSendingPasswordReset}>{isSendingPasswordReset ? "Sending…" : "Send reset email"}</Button></div></div>
      </Modal>
      <Confirmation
        title={modalAlert.title || "Register"}
        description={modalAlert.description || "Are you sure you want to register?"}
        open={modalAlert.open}
        onClose={modalAlert.onClose}
        onConfirm={modalAlert.onConfirm}
        icon={modalAlert.icon}
        variant={modalAlert.variant}
        buttons={modalAlert.buttons}
      />
    </>
  );
}

export default Main;
