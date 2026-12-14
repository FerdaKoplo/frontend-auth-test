import { useEffect, useState } from "react";
import Button from "./components/shared/button";
import { useAuthStore } from "./hooks/use-auth";
import { logoutSession, refreshSession } from "./lib/auth-api";
import Login from "./pages/auth/login";
import Register from "./pages/auth/register";
import SecurityTests from "./pages/security-tests";

function App() {
  // const [page, setPage] = useState<"auth" | "tests">("auth");
  const [mode, setMode] = useState<"login" | "register">("login");
  const [isCheckingSession, setIsCheckingSession] = useState<boolean>(true);
  const { isLogin, user, login, logout } = useAuthStore();

  useEffect(() => {
    let cancelled = false;

    refreshSession()
      .then((data) => {
        if (!cancelled) {
          login(data.user, data.accessToken);
        }
      })
      .catch(() => {
        console.warn("Belum Ada Session");
      })
      .finally(() => {
        if (!cancelled) {
          setIsCheckingSession(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [login]);

  const handleLogout = async () => {
    try {
      await logoutSession();
    } finally {
      logout();
    }
  };

  if (isCheckingSession) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-slate-800">
        Memuat
      </div>
    );
  }

  const renderContent = () => {
    // if (page === "tests") {
    //   return <SecurityTests />;
    // }
    if (isLogin && user) {
      return (
        <div className="flex items-center justify-center p-4 pt-12">
          <div className="flex w-full max-w-md flex-col gap-4 rounded border-2 border-black   p-6 ">
            <h1 className="text-xl font-semibold text-slate-900">
              Sudah Login
            </h1>
            <p className="text-sm text-slate-800">
              {user.email} ({user.role})
            </p>
            <Button title="Sign out" type="button" onClick={handleLogout} />
          </div>
        </div>
      );
    }
    if (mode === "login") {
      return <Login onSwitchToRegister={() => setMode("register")} />;
    }
    return <Register onSwitchToLogin={() => setMode("login")} />;
  };

  return (
    <div className="min-h-screen justify-center items-center flex">
      {/* <div className="flex justify-center gap-2 border-b border-slate-200 bg-white p-3"> */}
      {/*   <Button */}
      {/*     title="Auth" */}
      {/*     type="button" */}
      {/*     variant={page === "auth" ? "primary" : "secondary"} */}
      {/*     onClick={() => setPage("auth")} */}
      {/*   /> */}
      {/*   <Button */}
      {/*     title="Test Cases" */}
      {/*     type="button" */}
      {/*     variant={page === "tests" ? "primary" : "secondary"} */}
      {/*     onClick={() => setPage("tests")} */}
      {/*   /> */}
      {/* </div> */}
      {renderContent()}
    </div>
  );
}

export default App;
