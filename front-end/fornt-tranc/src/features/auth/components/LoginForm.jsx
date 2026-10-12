import { GalleryVerticalEnd } from "lucide-react"
import { SignupForm } from "@/components/auth/register-form"
export default function SignupPage() {
  return (
    <>
        <div className="w-full max-w-md mx-auto p-6 bg-black rounded-xl shadow-lg border border-slate-200">
            <div className="flex items-center justify-center">
                {/* <Input /> */}
            </div>

      </div>
    
    </>
  )
}


// import { useLocation, useNavigate } from "react-router-dom";
// import { toast } from "sonner";
// import { Input } from "../../../components/ui/input";
// import { useAuth } from "../hooks/useAuth";
// import { useEffect, useState } from "react";
// import { z } from "zod";

// const loginSchema = z.object({
//     email: z.string().email("Invalid email"),
//     password: z.string().min(8, "Password must be at least 8 characters"),
//     role: z.enum(["user", "admin", "moderator", "super_admin"]),
// });

// const registerSchema = z.object({
//     username: z.string().min(3, "Username must be at least 3 characters"),
//     email: z.string().email("Invalid email"),
//     password: z.string().min(8, "Password must be at least 8 characters"),
//     role: z.enum(["user", "admin", "moderator", "super_admin"]),
// });
// export default function LoginForm() {


//     //local vars
//     const navigate = useNavigate();
//     const [role, setRole] = useState("user");
//     const [username, setUsername] = useState("");
//     const [password, setPassword] = useState("");
//     const [email, setEmail] = useState("");
//     const [isOpen, setIsOpen] = useState(false);



//     // global vars
//     const { auth, setAuth } = useAuth();

//     function selectItem(item) {
//         setAuth((prev) => ({
//             ...prev,
//             user: {
//                 ...prev.user,
//                 role: item,
//             },
//         }));
//         setIsOpen(false);
//     }
//     const handleLogin = async () =>
//     {
//         const form = {username, email, password, role };
//         const result = loginSchema.safeParse(form);
//         if (!result.success) {
//             const message = result.error.issues
//                 .map((issue) => issue.message)
//                 .join(", ");

//             toast.error(message);
//             return;
//         }
//         console.log("Login form data:", result.data);
//         try {
//             const res = await fetch("http://127.0.0.1:3000/auth/login", {
//                 method: "POST",
//                 headers: {
//                     "Content-Type": "application/json"
//                 },
//                 credentials: "include",
//                 body: JSON.stringify(result.data)
//             });
//             const data = await res.json();
//             if (!res.ok) {
//                 throw new Error(data.message || "Login failed");
//             }
//             setAuth({
//                 user: data.user,
//                 accessToken: data.accessToken
//             });
//             console.log(auth);
//             toast.success("Login successful!");
//             navigate("/dashboard");
//         } catch (error) {
//             console.error("Login failed:", error);
//             toast.error("Login failed. Please try again.");
//         }
//     };
//     const handleRegister = async () => {
//         const form = { username, email, password ,role};
//         const result = registerSchema.safeParse(form);
//         if (!result.success) {
//             console.log(result.error.issues);
//             return;
//         }
//         // console.log("Register form data:", result.data.username);

//         try {
//             const res = await fetch("http://127.0.0.1:3000/auth/register", {
//                 method: "POST",
//                 headers: {
//                     "Content-Type": "application/json"
//                 },
//                 credentials: "include",
//                 body: JSON.stringify(result.data)
//             });
//             const data = await res.json();
//             if (!res.ok) {
//                 throw new Error(data.message || "Registration failed");
//             }
//             setAuth({
//                 user: data.user,
//                 accessToken: data.accessToken
//             });
//             console.log("Registration successful:", data);
//             console.log("User role set to:", role);
//             console.log("Access Token:", data.accessToken);
//             toast.success("Registration successful!");
//             navigate("/dashboard");
//         }
//         catch (error) {
//             console.error("Registration failed:", error);
//             console.error("Error name:", error.name);
//             console.error("Error message:", error.message);
//             toast.error("Registration failed. Please try again.");
//         }
//     };

//     return (
//         <>
//             <div className="bg-black w-full max-w-md mx-auto rounded-2xl border border-gray-200 bg-white p-6 shadow-lg">
//                 <div id="login-form" className="flex flex-col gap-5">
//                     <div className="flex flex-col gap-2">
//                         <label htmlFor="email" className="text-sm font-medium text-gray-700">Email</label>
//                         <Input 
//                             className="border-gray-300 focus:border-blue-500 focus:ring-blue-500 text-black"
//                             type="email" id="email" value={email} onChange={(e) => setEmail(e.target.value)} />
//                     </div>
//                     <div className="flex flex-col gap-2">
//                         <label htmlFor="username" className="text-sm font-medium text-gray-700">Username</label>
//                         <Input 
//                             className="border-gray-300 focus:border-blue-500 focus:ring-blue-500 text-black"
//                             type="username" id="username" value={username} onChange={(e) => setUsername(e.target.value)} />
//                     </div>
//                     <div className="flex flex-col gap-2">
//                         <label htmlFor="password" className="text-sm font-medium text-gray-700">password</label>
//                         <Input 
//                             className="border-gray-300 focus:border-blue-500 focus:ring-blue-500 text-black"
//                             type="password" id="password" value={password} onChange={(e) => setPassword(e.target.value)} />
//                     </div>
                    

//                     <div className="flex flex-col gap-2">
//                         <label className="text-sm font-medium text-gray-700">Role</label>

//                         <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gray-300 px-4 py-3 text-sm text-black">
//                             {["admin", "user", "superadmin", "contributor"].map((item) => (
//                             <label key={item} className="flex items-center gap-2 cursor-pointer capitalize">
//                                 {item}
//                                 <Input
//                                 type="radio"
//                                 name="role"
//                                 value={item}
//                                 checked={role === item}
//                                 onChange={(e) => setRole(e.target.value)}
//                                 className="accent-blue-600"
//                                 />
//                             </label>
//                             ))}
//                         </div>
//                     </div>
//                     <div id="additional-info" className="mt-4 text-center text-sm text-gray-500">
//                         {role === "admin" && (
//                             <h1 className="text-xl font-bold text-gray-800">
//                                 incase needed any addetonal data for the admin
//                             </h1>
//                         )}
//                         {role === "user" && (
//                             <h1 className="text-xl font-bold text-gray-800">
//                                 incase needed any addetonal data for the user
//                             </h1>
//                         )}
//                         {role === "superadmin" && (
//                             <h1 className="text-xl font-bold text-gray-800">
//                                 incase needed any addetonal data for the superadmin
//                             </h1>
//                         )}
//                         {role === "contributor" && (
//                             <h1 className="text-xl font-bold text-gray-800">
//                                 incase needed any addetonal data for the contributor
//                             </h1>
//                         )}
//                     </div>


//                     <div className="mt-2">
//                         <div className="w-full">
//                             <button 
//                             onClick={() => handleRegister()}
//                             className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
//                                 register
//                             </button>
//                         </div>
//                     </div>

//                 </div>
                
//             </div>
            
//         </>

//     );
// }


//         // <div className="w-full max-w-sm bg-surface border border-border rounded-xl p-8 shadow-lg">
//         //     <form>
//         //         {/* Username */}
//         //         <Input
//         //             textHolder="Enter your username"
//         //             className="border-red-500 focus:border-red-500 focus:ring-red-100"
//         //             type="text"
//         //             value={auth.user.username}
//         //             onChange={(e) =>
//         //                 setAuth((prev) => ({
//         //                     ...prev,
//         //                     user: {
//         //                         ...prev.user,
//         //                         username: e.target.value,
//         //                     },
//         //                 }))
//         //             }
//         //         />
//         //         <Input
//         //             textHolder="Enter your email"
//         //             className="border-red-500 focus:border-red-500 focus:ring-red-100"
//         //             type="text"
//         //             value={auth.user.email}
//         //             onChange={(e) =>
//         //                 setAuth((prev) => ({
//         //                     ...prev,
//         //                     user: {
//         //                         ...prev.user,
//         //                         email: e.target.value,
//         //                     },
//         //                 }))
//         //             }
//         //         />
//         //         <Input
//         //             textHolder="Enter your password"
//         //             class="invalid:border-pink-500 invalid:text-pink-600 focus:border-sky-500 focus:outline focus:outline-sky-500 focus:invalid:border-pink-500 focus:invalid:outline-pink-500 disabled:border-gray-200 disabled:bg-gray-50 disabled:text-gray-500 disabled:shadow-none dark:disabled:border-gray-700 dark:disabled:bg-gray-800/20"
//         //             type="text"
//         //             value={auth.user.password}
//         //             onChange={(e) =>
//         //                 setAuth((prev) => ({
//         //                     ...prev,
//         //                     user: {
//         //                         ...prev.user,
//         //                         password: e.target.value,
//         //                     },
//         //                 }))
//         //             }
//         //         />
//         //         <div className="relative mt-4">
//         //             <button
//         //                 type="button"
//         //                 className="w-full border border-border rounded-lg px-3 py-2 text-left"
//         //                 onClick={() => setIsOpen((prev) => !prev)}
//         //             >
//         //                 {auth.user.role || "Select Role"}
//         //             </button>

//         //             {isOpen && (
//         //                 <div className="absolute z-10 w-full mt-1 bg-surface border border-border rounded-lg shadow-lg">
//         //                     {["user", "admin", "moderator", "super_admin"].map(
//         //                         (item) => (
//         //                             <button
//         //                                 type="button"
//         //                                 key={item}
//         //                                 className="block w-full px-3 py-2 text-left hover:bg-gray-100"
//         //                                 onClick={() => selectItem(item)}
//         //                             >
//         //                                 {item}
//         //                             </button>
//         //                         )
//         //                     )}
//         //                 </div>
//         //             )}
//         //         </div>
//         //     </form>
//         //     <button
//         //         type="button"
//         //         className="w-full bg-primary text-white py-2.5 rounded-lg mt-4"
//         //         onClick={() => handleLogin()}
//         //     >
//         //         Click me
//         //     </button>
//         // </div>


// // const registerSchema = z.object({
// //     username: z.string().min(3, "Username must be at least 3 characters"),
// //     email: z.string().email("Invalid email"),
// //     password: z.string().min(8, "Password must be at least 8 characters")
// // });



// // function GoogleHandler(){};

// // export default function LoginForm()
// // {
// //     const { setAuth } = useAuth();
// //     const navigate = useNavigate();
// //     const location = useLocation();
// //     const [form, setForm] = useState({
// //         username: "",
// //         email: "",
// //         password: "",
// //     });

// //     const updateUserField = (field, value) => {
// //         setForm((prev) => ({
// //             ...prev,
// //             [field]: value,
// //         }));
// //     }

// //     useEffect(() => {
// //         const params = new URLSearchParams(location.search);
// //         const accessToken = params.get("accessToken");

// //         if (!accessToken) {
// //             return;
// //         }

// //         setAuth({
// //             user: null,
// //             accessToken,
// //             refreshToken: null
// //         });
// //         setUserRole("member");
// //         navigate("/dashboard", { replace: true });
// //     }, [location.search, navigate, setAuth, setUserRole]);
        


// //     const handleRegister = async (role, email, password, username) => {
// //         const form = { email, password, username };
// //         const result = registerSchema.safeParse(form);
// //         if (!result.success) {
// //             console.log(result.error.issues);
// //             return;
// //         }

// //         try {
// //             const res = await fetch("http://127.0.0.1:3000/auth/register", {
// //                 method: "POST",
// //                 headers: {
// //                     "Content-Type": "application/json"
// //                 },
// //                 credentials: "include",
// //                 body: JSON.stringify(result.data)
// //             });
// //             const data = await res.json();
// //             if (!res.ok) {
// //                 throw new Error(data.message || "Registration failed");
// //             }

// //             setAuth({
// //                 user: data.user,
// //                 accessToken: data.accessToken,
// //                 refreshToken: data.refreshToken
// //             });

// //             setUserRole("member");
// //             console.log("Registration successful:", data);
// //             console.log("User role set to:", role);
// //             console.log("Access Token:", data.accessToken);
// //             console.log("Refresh Token:", data.refreshToken);
// //             toast.success("Registration successful!");
// //             navigate("/dashboard");
// //         }
// //         catch (error) {
// //             console.error("Registration failed:", error);
// //             console.error("Error name:", error.name);
// //             console.error("Error message:", error.message);
// //             toast.error("Registration failed. Please try again.");
// //         }
// //     };
// //     const handleLogin = async (role, email, password) =>
// //     {
// //         const form = { email, password };
// //         const result = loginSchema.safeParse(form);
// //         if (!result.success) {
// //             console.log(result.error.issues);
// //             return;
// //         }

// //         try {
// //             const res = await fetch("http://127.0.0.1:3000/auth/login", {
// //                 method: "POST",
// //                 headers: {
// //                     "Content-Type": "application/json"
// //                 },
// //                 credentials: "include",
// //                 body: JSON.stringify(result.data)
// //             });
// //             const data = await res.json();
// //             if (!res.ok) {
// //                 throw new Error(data.message || "Login failed");
// //             }
// //             setAuth({
// //                 user: data.user,
// //                 accessToken: data.accessToken,
// //                 refreshToken: data.refreshToken
// //             });
// //             setUserRole(role);
// //             toast.success("Login successful!");
// //             navigate("/dashboard");
// //         } catch (error) {
// //             console.error("Login failed:", error);
// //             toast.error("Login failed. Please try again.");
// //         }
// //     };
// //     const handleGoogleLogin = async () => {
// //         try {
// //             // 1. Ask your backend to generate or verify the auth URL
// //             const response = await fetch(`http://127.0.0.1:3000/auth/google`,{
// //                 method: "GET",
// //                 credentials: "include"
// //             });
// //             if (!response.ok) throw new Error("Could not fetch auth URL");
            
// //             const data = await response.json(); // e.g., { url: "https://google.com..." }
            
// //             console.log("Google auth URL:", data.url);
// //             console.log("username:", data.username);
// //             console.log("email:", data.email);
// //             // 2. Only redirect if the backend responded successfully
// //             window.location.href = "http://127.0.0.1:3000/auth/google";
// //         } catch (error) {
// //             // This will now catch server errors, network failures, or 500 status codes!
// //             toast.error("Google login failed. Please try again.");
// //         }
// //         // window.location.href = "http://127.0.0.1:3000/auth/google";
// //     };
// //     // return (
// //     //     <div className="w-full max-w-sm bg-surface border border-border rounded-xl p-8 shadow-lg">
            



// //     //         <h2 className="text-2xl font-bold text-white mb-2 text-center">Join the lending pool</h2>
// //     //         <p className="text-sm text-gray-400 mb-8 text-center">Sign-in, <span className="text-red-400 underline cursor-pointer hover:text-red-300 transition-colors">or don't have an account yet?</span></p>
// //     //             <div>

// //     //             {page === "login" ? (
// //     //                 <div className="flex flex-col gap-4">

// //     //                     <input
// //     //                         className="w-full bg-surface text-white border border-border py-2.5 px-4 rounded-lg"
// //     //                         type="email"
// //     //                         placeholder="email@example.com"
// //     //                         value={email}
// //     //                         onChange={(e) => setEmail(e.target.value)}
// //     //                     />

// //     //                     <input
// //     //                         className="w-full bg-surface text-white border border-border py-2.5 px-4 rounded-lg"
// //     //                         type="password"
// //     //                         placeholder="Password"
// //     //                         value={password}
// //     //                         onChange={(e) => setPassword(e.target.value)}
// //     //                     />

// //     //                     <button className="w-full bg-primary text-white py-2.5 rounded-lg"
// //     //                         onClick={() => handleLogin("member", email, password)}
// //     //                     >
// //     //                         Sign in
// //     //                     </button>
                    
// //     //                     <button
// //     //                         onClick={() => setPage("register")}
// //     //                         className="w-full bg-surface text-gray-300 border border-border py-2.5 rounded-lg"
// //     //                     >
// //     //                         Register
// //     //                     </button>

// //     //                 </div>

// //     //             ) : (

// //     //                 <div className="flex flex-col gap-4">

// //     //                     <input
// //     //                         className="w-full bg-surface text-white border border-border py-2.5 px-4 rounded-lg"
// //     //                         type="text"
// //     //                         value={username}
// //     //                         onChange={(e) => setUsername(e.target.value)}
// //     //                         placeholder="Username"
// //     //                     />

// //     //                     <input
// //     //                         className="w-full bg-surface text-white border border-border py-2.5 px-4 rounded-lg"
// //     //                         type="email"
// //     //                         value={email}
// //     //                         onChange={(e) => setEmail(e.target.value)}
// //     //                         placeholder="email@example.com"
// //     //                     />

// //     //                     <input
// //     //                         className="w-full bg-surface text-white border border-border py-2.5 px-4 rounded-lg"
// //     //                         type="password"
// //     //                         value={password}
// //     //                         onChange={(e) => setPassword(e.target.value)}
// //     //                         placeholder="Password"
// //     //                     />

// //     //                     <button className="w-full bg-primary text-white py-2.5 rounded-lg"
// //     //                         onClick={() => handleRegister("member", email, password, username)}
// //     //                     >
// //     //                         Register
// //     //                     </button>

// //     //                     <button
// //     //                         onClick={() => setPage("login")}
// //     //                         className="w-full bg-surface text-gray-300 border border-border py-2.5 rounded-lg"
// //     //                     >
// //     //                         Sign in
// //     //                     </button>

// //     //                 </div>
// //     //             )}

// //     //         </div>
// //     //         <div className="mt-4 text-center text-gray-500 text-sm"> login with   Google  42  GiHub </div>
// //     //         <div>
// //     //             <button className="mr-3 p-2 bg-surface text-gray-300 border border-border py-2.5 rounded-lg"
// //     //                 // onClick={() => handleGoogleLogin("member")}
// //     //                 onClick={() => handleGoogleLogin()}
// //     //             >
// //     //                 Google
// //     //             </button>
// //     //             <button className="mr-3 p-2 bg-surface text-gray-300 border border-border py-2.5 rounded-lg">
// //     //                 42
// //     //             </button>
// //     //             <button className=" mr-3 p-2 bg-surface text-gray-300 border border-border py-2.5 rounded-lg">
// //     //                 GiHub
// //     //             </button>
// //     //             <button className="mr-3 p-2 bg-surface text-gray-300 border border-border py-2.5 rounded-lg"
// //     //                 onClick={async () => {
// //     //                     try {
// //     //                         const res = await fetch("http://127.0.0.1:3000/health", {
// //     //                             method: "GET",
// //     //                             headers: {
// //     //                                 "Content-Type": "application/json"
// //     //                             },
// //     //                             credentials: "include"
// //     //                         });
// //     //                         if (!res.ok) {
// //     //                             throw new Error(`HTTP error! status: ${res.status}`);
// //     //                         }
// //     //                         const data = await res.json();
// //     //                         console.log("Backend connection test result:", data);
// //     //                         toast.success("Backend connection test successful!");
// //     //                     } catch (error) {
// //     //                         console.error("Error testing backend connection:", error);
// //     //                         toast.error("Backend connection test failed. Please check the console for details.");
// //     //                     }
// //     //                 }}
// //     //             >
// //     //                 test back-end connection
// //     //             </button>
// //     //         </div>
// //     //     </div>
 
// //     // );
// //     // const { auth, setAuth } = useAuth();

// //     return (
// //         <>
// //             <div className="w-full max-w-sm bg-surface border border-border rounded-xl p-8 shadow-lg">
// //                 <p className="text-center text-gray-500">Welcome to login Page</p>
// //                 <form>
// //                     < Input
// //                         textHolder="Enter your username"
// //                         className="border-red-500 focus:border-red-500 focus:ring-red-100"
// //                         type="text"
// //                         value={form.username}
// //                         onChange={(e) => updateUserField("username", e.target.value)}
// //                         placeholder="enter@email.here"
// //                     />
// //                     < Input
// //                         textHolder="role"
// //                         className="border-red-500 focus:border-red-500 focus:ring-red-100"
// //                         type="text"
// //                         value={role}
// //                         onChange={(e) => setAuth(e.target.value)}
// //                         placeholder="enter@email.here"
// //                     />
// //                     < Input
// //                         textHolder="password"
// //                         className="border-red-500 focus:border-red-500 focus:ring-red-100"
// //                         type="password"
// //                         value={password}
// //                         onChange={(e) => setAuth(e.target.value)}
// //                         placeholder="enter@email.here"
// //                     />
// //                     < Input
// //                         textHolder="password"
// //                         className="border-red-500 focus:border-red-500 focus:ring-red-100"
// //                         type="text"
// //                         value={password}
// //                         onChange={(e) => setAuth(e.target.value)}
// //                         placeholder="enter@email.here"
// //                     /> 
// //                 </form>
// //                 <div>
// //                     <button
// //                         onClick={() => handleLogin("member", form.email, form.password)}
// //                         className="w-full bg-primary text-white py-2.5 rounded-lg mt-4"
// //                     >
// //                         Login
// //                     </button>
// //                 </div>

// //             </div>
// //         </>
// //     );
// // }



