// import { Link, useNavigate } from "react-router-dom";
// import { motion } from "motion/react";
// import { Mail, Lock } from "lucide-react";
// import PublicLayout from "../layouts/PublicLayout";

// function Login() {

//     const navigate = useNavigate();
//   return (
//     <PublicLayout>
//       <section className="flex min-h-[80vh] items-center justify-center px-5 py-16">
//         <motion.div
//           initial={{ opacity: 0, y: 25 }}
//           animate={{ opacity: 1, y: 0 }}
//           transition={{ duration: 0.5 }}
//           className="w-full max-w-md rounded-2xl border border-white/10 bg-white/[0.04] p-8 shadow-2xl shadow-purple-950/20"
//         >
//           <h1 className="text-3xl font-bold">Welcome Back</h1>
//           <p className="mt-2 text-gray-400">
//             Login to manage your marketing campaigns.
//           </p>

//           <form
//             className="mt-8 space-y-5"
//             onSubmit={(e) => {
//               e.preventDefault();
//               sessionStorage.setItem("demoLoggedIn", "true");

//     navigate("/dashboard");
//               alert("Authentication will be connected later.");
//             }}
//           >
//             <div>
//               <label className="mb-2 block text-sm text-gray-300">
//                 Email Address
//               </label>
//               <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/20 px-4">
//                 <Mail size={18} className="text-gray-500" />
//                 <input
//                   type="email"
//                   placeholder="you@example.com"
//                   required
//                   className="w-full bg-transparent py-4 text-white outline-none"
//                 />
//               </div>
//             </div>

//             <div>
//               <label className="mb-2 block text-sm text-gray-300">
//                 Password
//               </label>
//               <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/20 px-4">
//                 <Lock size={18} className="text-gray-500" />
//                 <input
//                   type="password"
//                   placeholder="Enter password"
//                   required
//                   className="w-full bg-transparent py-4 text-white outline-none"
//                 />
//               </div>
//             </div>

//             <button
//               type="submit"
//               className="w-full rounded-xl bg-purple-600 py-4 font-semibold transition hover:bg-purple-500"
//             >
//               Login
//             </button>
//           </form>

//           <p className="mt-6 text-center text-sm text-gray-400">
//             Don't have an account?{" "}
//             <Link
//               to="/register"
//               className="font-semibold text-purple-400 hover:text-purple-300"
//             >
//               Create Account
//             </Link>
//           </p>
//         </motion.div>
//       </section>
//     </PublicLayout>
//   );
// }

// export default Login;


import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { Mail, Lock } from "lucide-react";
import PublicLayout from "../layouts/PublicLayout";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            password,
          }),
        }
      );

      const data = await response.json();

      console.log("LOGIN RESPONSE:", {
  success: data.success,
  user: data.user,
  tokenReceived: !!data.token,
});

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Login failed.");
      }

      if (!data.token) {
        throw new Error("Authentication token was not received.");
      }

      // Store JWT for this browser session
      sessionStorage.setItem("token", data.token);
      sessionStorage.setItem(
        "user",
        JSON.stringify(data.user)
      );

      console.log("REDIRECTING TO:", 
  data.user?.role === "admin" ? "/admin" : "/dashboard"
);

      // Redirect according to account role
      if (data.user?.role === "admin") {
        navigate("/admin");
      } else {
        navigate("/dashboard");
      }
    } catch (err) {
      setError(
        err.message || "Unable to connect to the server."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <PublicLayout>
      <section className="flex min-h-[80vh] items-center justify-center px-5 py-16">
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md rounded-2xl border border-white/10 bg-white/[0.04] p-8 shadow-2xl shadow-purple-950/20"
        >
          <h1 className="text-3xl font-bold">Welcome Back</h1>

          <p className="mt-2 text-gray-400">
            Login to manage your marketing campaigns.
          </p>

          <form
            className="mt-8 space-y-5"
            onSubmit={handleLogin}
          >
            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Email Address
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/20 px-4">
                <Mail size={18} className="text-gray-500" />

                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  autoComplete="email"
                  className="w-full bg-transparent py-4 text-white outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Password
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/20 px-4">
                <Lock size={18} className="text-gray-500" />

                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  required
                  autoComplete="current-password"
                  className="w-full bg-transparent py-4 text-white outline-none"
                />
              </div>
            </div>

            {error && (
              <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-purple-600 py-4 font-semibold transition hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-400">
            Don't have an account?{" "}
            <Link
              to="/register"
              className="font-semibold text-purple-400 hover:text-purple-300"
            >
              Create Account
            </Link>
          </p>
        </motion.div>
      </section>
    </PublicLayout>
  );
}

export default Login;
