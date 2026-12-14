import { useState } from "react";
import Button from "../components/shared/button";
import { useAuthStore } from "../hooks/use-auth";
import { API_URL } from "../lib/auth-api";

interface TestResult {
  status: number;
  passed: boolean;
  detail: string;
}

interface TestCase {
  id: string;
  title: string;
  expected: number;
  run: () => Promise<TestResult>;
}

const registerTempUser = async (prefix: string): Promise<string> => {
  const email = `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}@example.com`;
  const res = await fetch(`${API_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password: "Password123!" }),
  });
  const data = await res.json();
  return data.accessToken as string;
};

const readDetail = async (res: Response): Promise<string> => {
  const data = await res.json().catch(() => null);
  return data ? JSON.stringify(data) : res.statusText;
};

const SecurityTests = () => {
  const token = useAuthStore((state) => state.token);
  const [results, setResults] = useState<Record<string, TestResult>>({});
  const [runningId, setRunningId] = useState<string | null>(null);

  const cases: TestCase[] = [
    {
      id: "no-token",
      title: "1. Tanpa token: GET /auth/me",
      expected: 401,
      run: async () => {
        const res = await fetch(`${API_URL}/auth/me`);
        return {
          status: res.status,
          passed: res.status === 401,
          detail: await readDetail(res),
        };
      },
    },
    {
      id: "tampered-token",
      title: "2. Token diubah: ubah payload JWT",
      expected: 401,
      run: async () => {
        const validToken = token ?? (await registerTempUser("tamper"));
        const parts = validToken.split(".");
        parts[1] = btoa(
          JSON.stringify({ sub: "tampered", email: "hacker@example.com" }),
        )
          .replaceAll("+", "-")
          .replaceAll("/", "_")
          .replaceAll("=", "");

        const tampered = parts.join(".");

        const res = await fetch(`${API_URL}/auth/me`, {
          headers: { Authorization: `Bearer ${tampered}` },
        });
        return {
          status: res.status,
          passed: res.status === 401,
          detail: await readDetail(res),
        };
      },
    },
    {
      id: "wrong-role",
      title: "3. Salah role: user biasa buka endpoint admin",
      expected: 403,
      run: async () => {
        const userToken = await registerTempUser("role-user");
        const res = await fetch(`${API_URL}/datasets/admin/all`, {
          headers: { Authorization: `Bearer ${userToken}` },
        });
        return {
          status: res.status,
          passed: res.status === 403,
          detail: await readDetail(res),
        };
      },
    },
    {
      id: "idor",
      title: "4. IDOR: user A minta dataset milik user B",
      expected: 403,
      run: async () => {
        const [tokenA, tokenB] = await Promise.all([
          registerTempUser("idor-a"),
          registerTempUser("idor-b"),
        ]);

        const createRes = await fetch(`${API_URL}/datasets`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${tokenB}`,
          },
          body: JSON.stringify({ title: "Dataset milik B" }),
        });
        const datasetB = await createRes.json();

        const res = await fetch(`${API_URL}/datasets/${datasetB.id}`, {
          headers: { Authorization: `Bearer ${tokenA}` },
        });
        return {
          status: res.status,
          passed: res.status === 403 || res.status === 404,
          detail: await readDetail(res),
        };
      },
    },
    {
      id: "brute-force",
      title: "5. Brute force: login ke-6 dalam 1 menit 429",
      expected: 429,
      run: async () => {
        const statuses: number[] = [];
        for (let index = 0; index < 6; index++) {
          const res = await fetch(`${API_URL}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              email: "bruteforce@example.com",
              password: "wrong-password",
            }),
          });
          statuses.push(res.status);
        }
        const sixth = statuses[statuses.length - 1];
        return {
          status: sixth,
          passed: sixth === 429,
          detail: `Status: ${statuses.join(", ")}`,
        };
      },
    },
    {
      id: "extra-field",
      title: '6. Input asing: tambah "role": "admin" saat register',
      expected: 400,
      run: async () => {
        const res = await fetch(`${API_URL}/auth/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: `extra-${Date.now()}@example.com`,
            password: "Password123!",
            role: "admin",
          }),
        });
        return {
          status: res.status,
          passed: res.status === 400,
          detail: await readDetail(res),
        };
      },
    },
  ];

  const runOne = async (tc: TestCase) => {
    setRunningId(tc.id);
    try {
      const result = await tc.run();
      setResults((prev) => ({ ...prev, [tc.id]: result }));
    } catch (err) {
      setResults((prev) => ({
        ...prev,
        [tc.id]: {
          status: 0,
          passed: false,
          detail: err instanceof Error ? err.message : "Request failed",
        },
      }));
    } finally {
      setRunningId(null);
    }
  };

  const runAll = async () => {
    for (const tc of cases) {
      await runOne(tc);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-slate-900">
          Security Test Cases
        </h1>
        <Button
          title="Run all"
          type="button"
          disabled={runningId !== null}
          onClick={() => void runAll()}
        />
      </div>

      {cases.map((tc) => {
        const result = results[tc.id];
        return (
          <div
            key={tc.id}
            className="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-medium text-slate-900">
                {tc.title}
              </span>
              <Button
                title={runningId === tc.id ? "Running..." : "Run"}
                type="button"
                disabled={runningId !== null}
                onClick={() => void runOne(tc)}
              />
            </div>

            {result ? (
              <div
                className={`rounded-lg px-3 py-2 text-xs ${
                  result.passed ? "text-green-900" : "text-red-800"
                }`}
              >
                <span className="font-semibold">
                  {result.passed ? "PASS" : "FAIL"} ({result.status} / expected{" "}
                  {tc.expected}):{" "}
                </span>
                <span className="break-all">{result.detail}</span>
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
};

export default SecurityTests;
