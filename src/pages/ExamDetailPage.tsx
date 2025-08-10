// // // import { useParams, useNavigate } from "react-router-dom";
// // // import { useState, useEffect } from "react";
// // // import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
// // // import ExamHeader from "./exams/components/ExamHeader";
// // // import ExamQuickInfo from "./exams/components/ExamQuickInfo";
// // // import ExamOverviewTab from "./exams/components/ExamOverviewTab";
// // // import ExamResourcesTab from "./exams/components/ExamResourcesTab";
// // // import ExamFAQsTab from "./exams/components/ExamFAQsTab";

// // // const getLoggedInUser = () => {
// // //   const userData = localStorage.getItem("user") || sessionStorage.getItem("user");
// // //   try {
// // //     return userData ? JSON.parse(userData) : null;
// // //   } catch (err) {
// // //     console.error("Error parsing user data:", err);
// // //     return null;
// // //   }
// // // };

// // // const ExamDetailPage = () => {
// // //   const { id } = useParams();
// // //   const navigate = useNavigate();
// // //   const [activeTab, setActiveTab] = useState("overview");
// // //   const [exam, setExam] = useState(null);
// // //   const [loading, setLoading] = useState(true);
// // //   const [error, setError] = useState(null);
// // //   const [user, setUser] = useState(null);
// // //   const [registrationStatus, setRegistrationStatus] = useState(null);
// // //   const [registrationError, setRegistrationError] = useState(null);
// // //   const [registrationLoading, setRegistrationLoading] = useState(false);
// // //   const [sdkLoaded, setSdkLoaded] = useState(false);

// // //   // Load exam details
// // //   useEffect(() => {
// // //     const fetchExam = async () => {
// // //       try {
// // //         setLoading(true);
// // //         const res = await fetch(`http://localhost:9595/api/exams/${id}`);
// // //         if (!res.ok) throw new Error("Failed to fetch exam details");
// // //         const data = await res.json();
// // //         setExam(data);
// // //       } catch (err) {
// // //         setError(err.message);
// // //       } finally {
// // //         setLoading(false);
// // //       }
// // //     };

// // //     setUser(getLoggedInUser());
// // //     if (id) fetchExam();
// // //     else {
// // //       setError("No exam ID provided");
// // //       setLoading(false);
// // //     }
// // //   }, [id]);

// // //   // Load Cashfree SDK
// // //   useEffect(() => {
// // //     const loadCashfreeSDK = () => {
// // //       return new Promise((resolve, reject) => {
// // //         const existingScript = document.querySelector('script[src*="cashfree.sandbox.js"]');
// // //         if (existingScript && (window).Cashfree) {
// // //           console.log("✅ Cashfree SDK already loaded.");
// // //           setSdkLoaded(true);
// // //           return resolve();
// // //         }

// // //         const script = document.createElement("script");
// // //         script.src = "https://sdk.cashfree.com/js/v3/cashfree.sandbox.js";
// // //         script.async = true;

// // //         script.onload = () => {
// // //           const checkInterval = setInterval(() => {
// // //             if ((window).Cashfree) {
// // //               clearInterval(checkInterval);
// // //               console.log("✅ Cashfree SDK fully loaded and ready.");
// // //               setSdkLoaded(true);
// // //               resolve();
// // //             }
// // //           }, 100);
// // //         };

// // //         script.onerror = (error) => {
// // //           console.error("❌ Failed to load Cashfree SDK:", error);
// // //           console.log("Attempting to load fallback Cashfree SDK...");
// // //           const fallbackScript = document.createElement("script");
// // //           fallbackScript.src = "https://sdk.cashfree.com/js/ui/2.0.0/cashfree.sandbox.js";
// // //           fallbackScript.async = true;

// // //           fallbackScript.onload = () => {
// // //             const checkInterval = setInterval(() => {
// // //               if ((window).Cashfree) {
// // //                 clearInterval(checkInterval);
// // //                 console.log("✅ Fallback Cashfree SDK loaded successfully.");
// // //                 setSdkLoaded(true);
// // //                 resolve();
// // //               }
// // //             }, 100);
// // //           };

// // //           fallbackScript.onerror = (fallbackError) => {
// // //             console.error("❌ Failed to load fallback Cashfree SDK:", fallbackError);
// // //             setRegistrationError("Failed to load Cashfree SDK. Please refresh the page or check your network.");
// // //             reject(fallbackError);
// // //           };

// // //           document.body.appendChild(fallbackScript);
// // //         };

// // //         document.body.appendChild(script);
// // //         console.log("Appending Cashfree SDK script to DOM:", script.src);
// // //       });
// // //     };

// // //     loadCashfreeSDK().catch((err) => {
// // //       console.error("SDK loading error:", err);
// // //       setRegistrationError("Cashfree SDK failed to load. Please refresh the page.");
// // //     });

// // //     const timeout = setTimeout(() => {
// // //       if (!(window).Cashfree) {
// // //         console.warn("Cashfree SDK timeout after 10 seconds.");
// // //         setRegistrationError("Cashfree SDK is taking too long to load. Please refresh the page.");
// // //       }
// // //     }, 10000);

// // //     return () => clearTimeout(timeout);
// // //   }, []);

// // //   const handleRegister = async () => {
// // //     if (!user || !user.id) {
// // //       setRegistrationError("Please login to register for the exam.");
// // //       return;
// // //     }

// // //     if (user.role !== "user") {
// // //       setRegistrationError("Only users can register for exams.");
// // //       return;
// // //     }

// // //     if (!(window).Cashfree) {
// // //       setRegistrationError("Cashfree SDK not ready. Please wait and try again.");
// // //       return;
// // //     }

// // //     setRegistrationLoading(true);
// // //     setRegistrationError(null);
// // //     setRegistrationStatus(null);

// // //     try {
// // //       const response = await fetch(
// // //         `http://localhost:9595/api/initiate?examId=${id}&userId=${user.id}`,
// // //         { method: "POST" }
// // //       );

// // //       if (!response.ok) {
// // //         const errorText = await response.text();
// // //         let message = "Failed to register or initiate payment.";
// // //         if (response.status === 400 || errorText.includes("not eligible")) {
// // //           message = "You are not eligible for this exam.";
// // //         } else if (response.status === 409 || errorText.includes("already registered")) {
// // //           message = "You are already registered.";
// // //         } else if (response.status === 403) {
// // //           message = "Permission denied to register.";
// // //         } else {
// // //           message = errorText;
// // //         }
// // //         throw new Error(message);
// // //       }

// // //       const data = await response.json();
// // //       const { orderToken, orderId } = data;

// // //       if (!orderToken) throw new Error("Missing payment token from server.");

// // //       console.log("Order Token:", orderToken);
// // //       console.log("Order ID:", orderId);

// // //       setRegistrationStatus("Registered successfully. Redirecting to payment...");

// // //       const cashfree = new (window).Cashfree({
// // //         mode: "sandbox",
// // //       });

// // //       console.log("Cashfree methods:", Object.getOwnPropertyNames(Object.getPrototypeOf(cashfree)));

// // //       if (typeof cashfree.checkout === "function") {
// // //         console.log("Initiating payment with checkout method...");
// // //         await cashfree.checkout({
// // //           paymentSessionId: orderToken,
// // //           returnUrl: `http://localhost:3000/payment-status?order_id=${orderId}`,
// // //         });
// // //         console.log("Payment initiated successfully via checkout");
// // //       }
// // //       else if (typeof cashfree.drop === "function") {
// // //         console.log("Initiating payment with drop method (v2 fallback)...");
// // //         await cashfree.drop(document.body, {
// // //           paymentSessionId: orderToken,
// // //           returnUrl: `http://localhost:3000/payment-status?order_id=${orderId}`,
// // //         });
// // //         console.log("Payment initiated successfully via drop");
// // //       } else {
// // //         throw new Error("No suitable payment initiation method found in Cashfree SDK.");
// // //       }
// // //     } catch (err) {
// // //       console.error("Payment initiation failed:", err);
// // //       setRegistrationError("Failed to initiate payment: " + (err.message || "Unknown error"));
// // //     } finally {
// // //       setRegistrationLoading(false);
// // //     }
// // //   };

// // //   if (error) {
// // //     return (
// // //       <div className="text-center py-16">
// // //         <h3 className="text-xl font-medium text-red-600">Error</h3>
// // //         <p>{error}</p>
// // //       </div>
// // //     );
// // //   }

// // //   if (!exam) {
// // //     return (
// // //       <div className="text-center py-16">
// // //         <h3 className="text-xl font-medium text-red-600">Exam Not Found</h3>
// // //         <p>No exam found for ID: {id}</p>
// // //       </div>
// // //     );
// // //   }

// // //   return (
// // //     <div className="min-h-screen bg-gray-50 py-12">
// // //       <div className="education-container">
// // //         <div className="bg-white rounded-lg shadow-md overflow-hidden">
// // //           <ExamHeader
// // //             title={exam.title || "Untitled Exam"}
// // //             subject={exam.subject || "Unknown Subject"}
// // //             image={
// // //               exam.image ||
// // //               "https://images.unsplash.com/photo-1509228623518-827b9141b9d2?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80"
// // //             }
// // //           />

// // //           <ExamQuickInfo
// // //             date={exam.date || "TBD"}
// // //             duration={exam.duration || "Not specified"}
// // //             fee={exam.price || "Not specified"}
// // //             location={exam.location || "Not specified"}
// // //           />

// // //           {(!user || user.role === "user") && (
// // //             <div className="p-6 border-t border-gray-200">
// // //               <h3 className="text-xl font-medium mb-4">Register for Exam</h3>
// // //               <div className="bg-gray-50 p-4 rounded-lg">
// // //                 {!user ? (
// // //                   <div className="p-3 bg-yellow-100 text-yellow-800 rounded-md">
// // //                     Please login to register for the exam.
// // //                   </div>
// // //                 ) : (
// // //                   <>
// // //                     <button
// // //                       onClick={handleRegister}
// // //                       disabled={registrationLoading || !sdkLoaded}
// // //                       className={`w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 ${
// // //                         registrationLoading || !sdkLoaded ? "opacity-50 cursor-not-allowed" : ""
// // //                       }`}
// // //                     >
// // //                       {registrationLoading ? "Registering..." : "Register for Exam"}
// // //                     </button>
// // //                     {registrationStatus && (
// // //                       <div className="mt-4 p-3 bg-green-100 text-green-800 rounded-md">
// // //                         {registrationStatus}
// // //                       </div>
// // //                     )}
// // //                     {registrationError && (
// // //                       <div className="mt-4 p-3 bg-red-100 text-red-800 rounded-md">
// // //                         {registrationError}
// // //                       </div>
// // //                     )}
// // //                   </>
// // //                 )}
// // //               </div>
// // //             </div>
// // //           )}

// // //           <div className="p-6">
// // //             <Tabs value={activeTab} onValueChange={setActiveTab}>
// // //               <TabsList className="mb-6">
// // //                 <TabsTrigger value="overview">Overview</TabsTrigger>
// // //                 <TabsTrigger value="resources">Resources</TabsTrigger>
// // //                 <TabsTrigger value="faqs">FAQs</TabsTrigger>
// // //               </TabsList>

// // //               <TabsContent value="overview">
// // //                 <ExamOverviewTab
// // //                   description={exam.description || "No description available"}
// // //                   eligibility={exam.eligibility || "Not specified"}
// // //                   registrationDeadline={exam.registrationDeadline || "TBD"}
// // //                   examDate={exam.date || "TBD"}
// // //                 />
// // //               </TabsContent>

// // //               <TabsContent value="resources">
// // //                 <ExamResourcesTab examId={id} examData={exam} />
// // //               </TabsContent>

// // //               <TabsContent value="faqs">
// // //                 <ExamFAQsTab />
// // //               </TabsContent>
// // //             </Tabs>
// // //           </div>
// // //         </div>
// // //       </div>
// // //     </div>
// // //   );
// // // };

// // // export default ExamDetailPage;

// // // import { useParams, useNavigate } from "react-router-dom";
// // // import { useState, useEffect } from "react";
// // // import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
// // // import ExamHeader from "./exams/components/ExamHeader";
// // // import ExamQuickInfo from "./exams/components/ExamQuickInfo";
// // // import ExamOverviewTab from "./exams/components/ExamOverviewTab";
// // // import ExamResourcesTab from "./exams/components/ExamResourcesTab";
// // // import ExamFAQsTab from "./exams/components/ExamFAQsTab";

// // // const getLoggedInUser = () => {
// // //   const userData = localStorage.getItem("user") || sessionStorage.getItem("user");
// // //   try {
// // //     return userData ? JSON.parse(userData) : null;
// // //   } catch (err) {
// // //     console.error("Error parsing user data:", err);
// // //     return null;
// // //   }
// // // };

// // // const ExamDetailPage = () => {
// // //   const { id } = useParams();
// // //   const navigate = useNavigate();
// // //   const [activeTab, setActiveTab] = useState("overview");
// // //   const [exam, setExam] = useState<any>(null);
// // //   const [loading, setLoading] = useState(true);
// // //   const [error, setError] = useState<string | null>(null);
// // //   const [user, setUser] = useState<any>(null);
// // //   const [registrationStatus, setRegistrationStatus] = useState<string | null>(null);
// // //   const [registrationError, setRegistrationError] = useState<string | null>(null);
// // //   const [registrationLoading, setRegistrationLoading] = useState(false);
// // //   const [sdkLoaded, setSdkLoaded] = useState(false);

// // //   // Load exam details
// // //   useEffect(() => {
// // //     const fetchExam = async () => {
// // //       try {
// // //         setLoading(true);
// // //         const res = await fetch(`http://localhost:9595/api/exams/${id}`);
// // //         if (!res.ok) throw new Error("Failed to fetch exam details");
// // //         const data = await res.json();
// // //         setExam(data);
// // //       } catch (err: any) {
// // //         setError(err.message);
// // //       } finally {
// // //         setLoading(false);
// // //       }
// // //     };

// // //     setUser(getLoggedInUser());
// // //     if (id) fetchExam();
// // //     else {
// // //       setError("No exam ID provided");
// // //       setLoading(false);
// // //     }
// // //   }, [id]);

// // //   // Load Cashfree SDK
// // //   useEffect(() => {
// // //     const loadCashfreeSDK = () => {
// // //       return new Promise<void>((resolve, reject) => {
// // //         const existingScript = document.querySelector('script[src*="cashfree.sandbox.js"]');
// // //         if (existingScript && (window as any).Cashfree) {
// // //           console.log("✅ Cashfree SDK already loaded.");
// // //           setSdkLoaded(true);
// // //           return resolve();
// // //         }

// // //         const tryLoadScript = (url: string, isFallback = false) => {
// // //           const script = document.createElement("script");
// // //           script.src = url;
// // //           script.async = true;

// // //           script.onload = () => {
// // //             const checkInterval = setInterval(() => {
// // //               if ((window as any).Cashfree) {
// // //                 clearInterval(checkInterval);
// // //                 console.log(`✅ ${isFallback ? "Fallback" : "Primary"} Cashfree SDK loaded successfully.`);
// // //                 setSdkLoaded(true);
// // //                 resolve();
// // //               }
// // //             }, 100);
// // //           };

// // //           script.onerror = (error) => {
// // //             console.error(`❌ Failed to load ${isFallback ? "fallback" : "primary"} Cashfree SDK:`, error);
// // //             if (!isFallback) {
// // //               console.log("Attempting to load fallback Cashfree SDK...");
// // //               tryLoadScript("https://sdk.cashfree.com/js/v3/cashfree.sandbox.js", true);
// // //             } else {
// // //               setRegistrationError("Failed to load Cashfree SDK. Please refresh the page or check your network.");
// // //               reject(error);
// // //             }
// // //           };

// // //           document.body.appendChild(script);
// // //           console.log("Appending Cashfree SDK script to DOM:", url);
// // //         };

// // //         // Use v2 as primary since it works reliably
// // //         tryLoadScript("https://sdk.cashfree.com/js/ui/2.0.0/cashfree.sandbox.js");
// // //       });
// // //     };

// // //     loadCashfreeSDK().catch((err) => {
// // //       console.error("SDK loading error:", err);
// // //       setRegistrationError("Cashfree SDK failed to load. Please refresh the page.");
// // //     });

// // //     const timeout = setTimeout(() => {
// // //       if (!(window as any).Cashfree) {
// // //         console.warn("Cashfree SDK timeout after 10 seconds.");
// // //         setRegistrationError("Cashfree SDK is taking too long to load. Please refresh the page.");
// // //       }
// // //     }, 10000);

// // //     return () => clearTimeout(timeout);
// // //   }, []);

// // //   const handleRegister = async () => {
// // //     if (!user || !user.id) {
// // //       setRegistrationError("Please login to register for the exam.");
// // //       return;
// // //     }

// // //     if (user.role !== "user") {
// // //       setRegistrationError("Only users can register for exams.");
// // //       return;
// // //     }

// // //     if (!(window as any).Cashfree) {
// // //       setRegistrationError("Cashfree SDK not ready. Please wait and try again.");
// // //       return;
// // //     }

// // //     setRegistrationLoading(true);
// // //     setRegistrationError(null);
// // //     setRegistrationStatus(null);

// // //     try {
// // //       const response = await fetch(
// // //         `http://localhost:9595/api/initiate?examId=${id}&userId=${user.id}`,
// // //         { method: "POST" }
// // //       );

// // //       if (!response.ok) {
// // //         const errorText = await response.text();
// // //         let message = "Failed to register or initiate payment.";
// // //         if (response.status === 400 || errorText.includes("not eligible")) {
// // //           message = "You are not eligible for the exam.";
// // //         } else if (response.status === 409 || errorText.includes("already registered")) {
// // //           message = "You are already registered.";
// // //         } else if (response.status === 403) {
// // //           message = "Permission denied to register.";
// // //         } else {
// // //           message = errorText;
// // //         }
// // //         throw new Error(message);
// // //       }

// // //       const data = await response.json();
// // //       const { orderToken, orderId } = data;

// // //       if (!orderToken) throw new Error("Missing payment token from server.");

// // //       console.log("Order Token:", orderToken);
// // //       console.log("Order ID:", orderId);

// // //       setRegistrationStatus("Registered successfully. Redirecting to payment...");

// // //       const cashfree = new (window as any).Cashfree({
// // //         mode: "sandbox",
// // //       });

// // //       console.log("Cashfree instance:", cashfree);
// // //       console.log("Cashfree methods:", Object.getOwnPropertyNames(cashfree).concat(Object.getOwnPropertyNames(Object.getPrototypeOf(cashfree))));

// // //       if (typeof cashfree.drop === "function") {
// // //         console.log("Initiating payment with drop method (v2)...");
// // //        await cashfree.drop({
// // //   paymentSessionId: orderToken,
// // //   container: "#cashfree-drop-container",
// // //   returnUrl: `http://localhost:3000/payment-status?order_id=${orderId}`,

// // //   components: [
// // //     "order-details",
// // //     "card",
// // //     "netbanking",
// // //     "upi",
// // //     "paylater",
// // //     "wallet"
// // //   ],

// // //   onPaymentSuccess: (data: any) => {
// // //     console.log("✅ Payment Success:", data);
// // //     navigate(`/payment-status?order_id=${orderId}`);
// // //   },
// // //   onPaymentFailure: (error: any) => {
// // //     console.error("❌ Payment Failed:", error);
// // //     setRegistrationError("Payment failed. Please try again.");
// // //   },
// // //   onError: (err: any) => {
// // //     console.error("💥 SDK Error:", err);
// // //     setRegistrationError("Unexpected error occurred during payment.");
// // //   }
// // // });

// // //         console.log("Payment initiated successfully via drop");
// // //       } else if (typeof cashfree.checkout === "function") {
// // //         console.log("Initiating payment with checkout method (v3)...");
// // //         await cashfree.checkout({
// // //           paymentSessionId: orderToken,
// // //           returnUrl: `http://localhost:3000/payment-status?order_id=${orderId}`,
// // //         });
// // //         console.log("Payment initiated successfully via checkout");
// // //       } else {
// // //         throw new Error("No suitable payment initiation method found in Cashfree SDK.");
// // //       }
// // //     } catch (err: any) {
// // //       console.error("Payment initiation failed:", err);
// // //       setRegistrationError("Failed to initiate payment: " + (err.message || "Unknown error"));
// // //     } finally {
// // //       setRegistrationLoading(false);
// // //     }
// // //   };

// // //   if (error) {
// // //     return (
// // //       <div className="text-center py-16">
// // //         <h3 className="text-xl font-medium text-red-600">Error</h3>
// // //         <p>{error}</p>
// // //       </div>
// // //     );
// // //   }

// // //   if (!exam) {
// // //     return (
// // //       <div className="text-center py-16">
// // //         <h3 className="text-xl font-medium text-red-600">Exam Not Found</h3>
// // //         <p>No exam found for ID: {id}</p>
// // //       </div>
// // //     );
// // //   }

// // //   return (
// // //     <div className="min-h-screen bg-gray-50 py-12">
// // //       <div className="container mx-auto px-4">
// // //         <div className="bg-white rounded-lg shadow-md overflow-hidden">
// // //           <ExamHeader
// // //             title={exam.title || "Untitled Exam"}
// // //             subject={exam.subject || "Unknown Subject"}
// // //             image={
// // //               exam.image ||
// // //               "https://images.unsplash.com/photo-1509228623518-827b9141b9d2?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80"
// // //             }
// // //           />

// // //           <ExamQuickInfo
// // //             date={exam.date || "TBD"}
// // //             duration={exam.duration || "Not specified"}
// // //             fee={exam.price || "Not specified"}
// // //             location={exam.location || "Not specified"}
// // //           />

// // //           <div id="cashfree-drop-container" className="mt-4" />


// // //           {(!user || user.role === "user") && (
            
// // //             <div className="p-6 border-t border-gray-200">
// // //               <h3 className="text-xl font-semibold mb-4">Register for Exam</h3>
// // //               <div className="bg-gray-50 p-4 rounded-lg">
// // //                 {!user ? (
// // //                   <div className="p-3 bg-yellow-100 text-yellow-800 rounded-md">
// // //                     Please login to register for the exam.
// // //                   </div>
// // //                 ) : (
// // //                   <>
// // //                     <button
// // //                       onClick={handleRegister}
// // //                       disabled={registrationLoading || !sdkLoaded}
// // //                       className={`w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 ${
// // //                         registrationLoading || !sdkLoaded ? "opacity-50 cursor-not-allowed" : ""
// // //                       }`}
// // //                     >
// // //                       {registrationLoading ? "Registering..." : "Register for Exam"}
// // //                     </button>
// // //                     {registrationStatus && (
// // //                       <div className="mt-4 p-3 bg-green-100 text-green-800 rounded-md">
// // //                         {registrationStatus}
// // //                       </div>
// // //                     )}
// // //                     {registrationError && (
// // //                       <div className="mt-4 p-3 bg-red-100 text-red-800 rounded-md">
// // //                         {registrationError}
// // //                       </div>
// // //                     )}
// // //                   </>
// // //                 )}
// // //               </div>
// // //             </div>
// // //           )}

// // //           <div className="p-6">
// // //             <Tabs value={activeTab} onValueChange={setActiveTab}>
// // //               <TabsList className="mb-6">
// // //                 <TabsTrigger value="overview">Overview</TabsTrigger>
// // //                 <TabsTrigger value="resources">Resources</TabsTrigger>
// // //                 <TabsTrigger value="faqs">FAQs</TabsTrigger>
// // //               </TabsList>

// // //               <TabsContent value="overview">
// // //                 <ExamOverviewTab
// // //                   description={exam.description || "No description available"}
// // //                   eligibility={exam.eligibility || "Not specified"}
// // //                   registrationDeadline={exam.registrationDeadline || "TBD"}
// // //                   examDate={exam.date || "TBD"}
// // //                 />
// // //               </TabsContent>

// // //               <TabsContent value="resources">
// // //                 <ExamResourcesTab examId={id} examData={exam} />
// // //               </TabsContent>

// // //               <TabsContent value="faqs">
// // //                 <ExamFAQsTab />
// // //               </TabsContent>
// // //             </Tabs>
// // //           </div>
// // //         </div>
// // //       </div>
// // //     </div>
// // //   );
// // // };

// // // export default ExamDetailPage;


// // import { useParams, useNavigate } from "react-router-dom";
// // import { useState, useEffect } from "react";
// // import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
// // import ExamHeader from "./exams/components/ExamHeader";
// // import ExamQuickInfo from "./exams/components/ExamQuickInfo";
// // import ExamOverviewTab from "./exams/components/ExamOverviewTab";
// // import ExamResourcesTab from "./exams/components/ExamResourcesTab";
// // import ExamFAQsTab from "./exams/components/ExamFAQsTab";

// // const getLoggedInUser = () => {
// //   const userData = localStorage.getItem("user") || sessionStorage.getItem("user");
// //   try {
// //     return userData ? JSON.parse(userData) : null;
// //   } catch (err) {
// //     console.error("Error parsing user data:", err);
// //     return null;
// //   }
// // };

// // const ExamDetailPage = () => {
// //   const { id } = useParams();
// //   const navigate = useNavigate();
// //   const [activeTab, setActiveTab] = useState("overview");
// //   const [exam, setExam] = useState<any>(null);
// //   const [loading, setLoading] = useState(true);
// //   const [error, setError] = useState<string | null>(null);
// //   const [user, setUser] = useState<any>(null);
// //   const [registrationStatus, setRegistrationStatus] = useState<string | null>(null);
// //   const [registrationError, setRegistrationError] = useState<string | null>(null);
// //   const [registrationLoading, setRegistrationLoading] = useState(false);
// //   const [sdkLoaded, setSdkLoaded] = useState(false);

// //   // Load exam details
// //   useEffect(() => {
// //     const fetchExam = async () => {
// //       try {
// //         setLoading(true);
// //         const res = await fetch(`http://localhost:9595/api/exams/${id}`);
// //         if (!res.ok) throw new Error("Failed to fetch exam details");
// //         const data = await res.json();
// //         setExam(data);
// //       } catch (err: any) {
// //         setError(err.message);
// //       } finally {
// //         setLoading(false);
// //       }
// //     };

// //     setUser(getLoggedInUser());
// //     if (id) fetchExam();
// //     else {
// //       setError("No exam ID provided");
// //       setLoading(false);
// //     }
// //   }, [id]);

// //   // Load Cashfree SDK (prioritize v3)
// //   useEffect(() => {
// //     const loadCashfreeSDK = () => {
// //       return new Promise<void>((resolve, reject) => {
// //         const existingScript = document.querySelector('script[src*="cashfree.sandbox.js"]');
// //         if (existingScript && (window as any).Cashfree) {
// //           console.log("✅ Cashfree SDK already loaded.");
// //           setSdkLoaded(true);
// //           return resolve();
// //         }

// //         const tryLoadScript = (url: string, isFallback = false) => {
// //           const script = document.createElement("script");
// //           script.src = url;
// //           script.async = true;

// //           script.onload = () => {
// //             const checkInterval = setInterval(() => {
// //               if ((window as any).Cashfree) {
// //                 clearInterval(checkInterval);
// //                 console.log(`✅ ${isFallback ? "Fallback" : "Primary"} Cashfree SDK loaded successfully.`);
// //                 setSdkLoaded(true);
// //                 resolve();
// //               }
// //             }, 100);
// //           };

// //           script.onerror = (error) => {
// //             console.error(`❌ Failed to load ${isFallback ? "fallback" : "primary"} Cashfree SDK:`, error);
// //             if (!isFallback) {
// //               console.log("Attempting to load fallback Cashfree SDK...");
// //               tryLoadScript("https://sdk.cashfree.com/js/ui/2.0.0/cashfree.sandbox.js", true);
// //             } else {
// //               setRegistrationError("Failed to load Cashfree SDK. Please refresh the page or check your network.");
// //               reject(error);
// //             }
// //           };

// //           document.body.appendChild(script);
// //           console.log("Appending Cashfree SDK script to DOM:", url);
// //         };

// //         // Use v3 as primary for simpler checkout method
// //         tryLoadScript("https://sdk.cashfree.com/js/v3/cashfree.sandbox.js");
// //       });
// //     };

// //     loadCashfreeSDK().catch((err) => {
// //       console.error("SDK loading error:", err);
// //       setRegistrationError("Cashfree SDK failed to load. Please refresh the page.");
// //     });

// //     const timeout = setTimeout(() => {
// //       if (!(window as any).Cashfree) {
// //         console.warn("Cashfree SDK timeout after 10 seconds.");
// //         setRegistrationError("Cashfree SDK is taking too long to load. Please refresh the page.");
// //       }
// //     }, 10000);

// //     return () => clearTimeout(timeout);
// //   }, []);

// //   const handleRegister = async () => {
// //   if (!user || !user.id) {
// //     setRegistrationError("Please login to register for the exam.");
// //     return;
// //   }

// //   if (user.role !== "user") {
// //     setRegistrationError("Only users can register for exams.");
// //     return;
// //   }

// //   if (!(window as any).Cashfree) {
// //     setRegistrationError("Cashfree SDK not ready. Please wait and try again.");
// //     return;
// //   }

// //   setRegistrationLoading(true);
// //   setRegistrationError(null);
// //   setRegistrationStatus(null);

// //   try {
// //     const response = await fetch(
// //       `http://localhost:9595/api/initiate?examId=${id}&userId=${user.id}`,
// //       { method: "POST" }
// //     );

// //     if (!response.ok) {
// //       const errorText = await response.text();
// //       let message = "Failed to register or initiate payment.";
// //       if (response.status === 400 || errorText.includes("not eligible")) {
// //         message = "You are not eligible for the exam.";
// //       } else if (response.status === 409 || errorText.includes("already registered")) {
// //         message = "You are already registered.";
// //       } else if (response.status === 403) {
// //         message = "Permission denied to register.";
// //       } else {
// //         message = errorText;
// //       }
// //       throw new Error(message);
// //     }

// //     const data = await response.json();
// //     const { orderToken, orderId } = data;

// //     if (!orderToken) throw new Error("Missing payment token from server.");

// //     console.log("Order Token:", orderToken);
// //     console.log("Order ID:", orderId);

// //     setRegistrationStatus("Registered successfully. Redirecting to payment...");

// //     const cashfree = new (window as any).Cashfree({
// //       mode: "sandbox", // Explicitly set the environment
// //     });

// //     console.log("Cashfree instance:", cashfree);

// //  if (typeof cashfree.drop === "function") {
// //   console.log("Initiating payment with drop method (v2)...");

// //   // Ensure the payment container exists in the DOM
// //   const dropinContainer = document.querySelector("#cashfree-drop-container");
// //   if (!dropinContainer) {
// //     throw new Error("Payment container element '#cashfree-drop-container' not found in the DOM.");
// //   }

// //   // Configuration object with required callbacks
// //   const dropConfig = {
// //     paymentSessionId: "session_dzmoP7Ku54RW8yDB2gacuytD2kpgMfWdmC_ENpdHsMBc0A_zMbfwlWKgFqcihzvlUkGgAUM0NPAWCnRw3dEt3kbwAtRILfRuEaXVUyA7J_yGCJ0phPlKAYmNJXozZgpaymentpayment", // Your order token
// //     container: "#cashfree-drop-container", // DOM element for the payment UI
// //     returnUrl: `http://localhost:3000/payment-status?order_id=7e29fef5-0611-4d77-a3c3-c8c220569e73`, // Redirect URL after payment
// //     components: ["order-details", "card", "netbanking", "upi", "paylater", "wallet"], // Payment options
// //     onPaymentSuccess: (data) => {
// //       console.log("✅ Payment Success:", data);
// //       // Redirect to a success page or handle success logic
// //       window.location.href = `/payment-status?order_id=7e29fef5-0611-4d77-a3c3-c8c220569e73`;
// //     },
// //     onPaymentFailure: (error) => {
// //       console.error("❌ Payment Failed:", error);
// //       // Handle payment failure (e.g., show an error message)
// //     },
// //     onError: (err) => {
// //       console.error("💥 SDK Error:", err);
// //       // Handle unexpected errors
// //     },
// //   };

// //   // Initiate the payment
// //   cashfree.drop(dropConfig);
// //   console.log("Payment initiation triggered successfully.");
// // } else {
// //   console.error("Cashfree drop method is not available.");
// // }
// // } catch (err: any) {
// //     console.error("Payment initiation failed:", err);
// //     setRegistrationError("Failed to initiate payment: " + (err.message || "Unknown error"));
// //   } finally {
// //     setRegistrationLoading(false);
// //   }
// // };

// //   if (error) {
// //     return (
// //       <div className="text-center py-16">
// //         <h3 className="text-xl font-medium text-red-600">Error</h3>
// //         <p>{error}</p>
// //       </div>
// //     );
// //   }

// //   if (!exam) {
// //     return (
// //       <div className="text-center py-16">
// //         <h3 className="text-xl font-medium text-red-600">Exam Not Found</h3>
// //         <p>No exam found for ID: {id}</p>
// //       </div>
// //     );
// //   }

// //   return (
// //     <div className="min-h-screen bg-gray-50 py-12">
// //       <div className="container mx-auto px-4">
// //         <div className="bg-white rounded-lg shadow-md overflow-hidden">
// //           <ExamHeader
// //             title={exam.title || "Untitled Exam"}
// //             subject={exam.subject || "Unknown Subject"}
// //             image={
// //               exam.image ||
// //               "https://images.unsplash.com/photo-1509228623518-827b9141b9d2?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80"
// //             }
// //           />

// //           <ExamQuickInfo
// //             date={exam.date || "TBD"}
// //             duration={exam.duration || "Not specified"}
// //             fee={exam.price || "Not specified"}
// //             location={exam.location || "Not specified"}
// //           />

// //           <div id="cashfree-drop-container" className="mt-4" />

// //           {(!user || user.role === "user") && (
// //             <div className="p-6 border-t border-gray-200">
// //               <h3 className="text-xl font-semibold mb-4">Register for Exam</h3>
// //               <div className="bg-gray-50 p-4 rounded-lg">
// //                 {!user ? (
// //                   <div className="p-3 bg-yellow-100 text-yellow-800 rounded-md">
// //                     Please login to register for the exam.
// //                   </div>
// //                 ) : (
// //                   <>
// //                     <button
// //                       onClick={handleRegister}
// //                       disabled={registrationLoading || !sdkLoaded}
// //                       className={`w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 ${
// //                         registrationLoading || !sdkLoaded ? "opacity-50 cursor-not-allowed" : ""
// //                       }`}
// //                     >
// //                       {registrationLoading ? "Registering..." : "Register for Exam"}
// //                     </button>
// //                     {registrationStatus && (
// //                       <div className="mt-4 p-3 bg-green-100 text-green-800 rounded-md">
// //                         {registrationStatus}
// //                       </div>
// //                     )}
// //                     {registrationError && (
// //                       <div className="mt-4 p-3 bg-red-100 text-red-800 rounded-md">
// //                         {registrationError}
// //                       </div>
// //                     )}
// //                   </>
// //                 )}
// //               </div>
// //             </div>
// //           )}

// //           <div className="p-6">
// //             <Tabs value={activeTab} onValueChange={setActiveTab}>
// //               <TabsList className="mb-6">
// //                 <TabsTrigger value="overview">Overview</TabsTrigger>
// //                 <TabsTrigger value="resources">Resources</TabsTrigger>
// //                 <TabsTrigger value="faqs">FAQs</TabsTrigger>
// //               </TabsList>

// //               <TabsContent value="overview">
// //                 <ExamOverviewTab
// //                   description={exam.description || "No description available"}
// //                   eligibility={exam.eligibility || "Not specified"}
// //                   registrationDeadline={exam.registrationDeadline || "TBD"}
// //                   examDate={exam.date || "TBD"}
// //                 />
// //               </TabsContent>

// //               <TabsContent value="resources">
// //                 <ExamResourcesTab examId={id} examData={exam} />
// //               </TabsContent>

// //               <TabsContent value="faqs">
// //                 <ExamFAQsTab />
// //               </TabsContent>
// //             </Tabs>
// //           </div>
// //         </div>
// //       </div>
// //     </div>
// //   );
// // };

// // export default ExamDetailPage;




// import { useParams, useNavigate } from "react-router-dom";
// import { useState, useEffect, useRef } from "react";
// import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
// import ExamHeader from "./exams/components/ExamHeader";
// import ExamQuickInfo from "./exams/components/ExamQuickInfo";
// import ExamOverviewTab from "./exams/components/ExamOverviewTab";
// import ExamResourcesTab from "./exams/components/ExamResourcesTab";
// import ExamFAQsTab from "./exams/components/ExamFAQsTab";

// const getLoggedInUser = () => {
//   const userData = localStorage.getItem("user") || sessionStorage.getItem("user");
//   try {
//     return userData ? JSON.parse(userData) : null;
//   } catch (err) {
//     console.error("Error parsing user data:", err);
//     return null;
//   }
// };

// const ExamDetailPage = () => {
//   const { id } = useParams();
//   const navigate = useNavigate();
//   const [activeTab, setActiveTab] = useState("overview");
//   const [exam, setExam] = useState<any>(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);
//   const [user, setUser] = useState<any>(null);
//   const [registrationStatus, setRegistrationStatus] = useState<string | null>(null);
//   const [registrationError, setRegistrationError] = useState<string | null>(null);
//   const [registrationLoading, setRegistrationLoading] = useState(false);
//   const [sdkLoaded, setSdkLoaded] = useState(false);
//   const containerRef = useRef<HTMLDivElement>(null);

//   // Load exam details
//   useEffect(() => {
//     const fetchExam = async () => {
//       try {
//         setLoading(true);
//         const res = await fetch(`http://localhost:9595/api/exams/${id}`);
//         if (!res.ok) throw new Error("Failed to fetch exam details");
//         const data = await res.json();
//         setExam(data);
//       } catch (err: any) {
//         setError(err.message);
//       } finally {
//         setLoading(false);
//       }
//     };

//     setUser(getLoggedInUser());
//     if (id) fetchExam();
//     else {
//       setError("No exam ID provided");
//       setLoading(false);
//     }
//   }, [id]);

//   // Load Cashfree SDK
//   useEffect(() => {
//   const loadCashfreeSDK = async () => {
//     if ((window as any).Cashfree) {
//       console.log("✅ Cashfree SDK already loaded.");
//       setSdkLoaded(true);
//       return;
//     }

//     const script = document.createElement("script");
//     script.src = "https://sdk.cashfree.com/js/v3/cashfree.js";
//     script.async = true;
//     script.onload = () => {
//       if ((window as any).Cashfree) {
//         console.log("✅ Cashfree SDK loaded successfully.");
//         setSdkLoaded(true);
//       } else {
//         setRegistrationError("Cashfree SDK failed to initialize.");
//       }
//     };
//     script.onerror = () => {
//       console.error("❌ Failed to load Cashfree SDK");
//       setRegistrationError("Cashfree SDK failed to load. Please check your connection.");
//     };
//     document.body.appendChild(script);
//   };

//   loadCashfreeSDK();
// }, []);


//  const handleRegister = async () => {
//   if (!user || !user.id) {
//     setRegistrationError("Please login to register for the exam.");
//     return;
//   }

//   if (user.role !== "user") {
//     setRegistrationError("Only users can register for exams.");
//     return;
//   }

//   if (!(window as any).Cashfree) {
//     setRegistrationError("Cashfree SDK not ready. Please wait and try again.");
//     return;
//   }

//   setRegistrationLoading(true);
//   setRegistrationError(null);
//   setRegistrationStatus(null);

//   try {
//     const response = await fetch(
//       `http://localhost:9595/api/initiate?examId=${id}&userId=${user.id}`,
//       {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//       }
//     );

//     if (!response.ok) {
//       const errorText = await response.text();
//       let message = "Failed to register or initiate payment.";
//       if (response.status === 400 || errorText.includes("not eligible")) {
//         message = "You are not eligible for the exam.";
//       } else if (response.status === 409 || errorText.includes("already registered")) {
//         message = "You are already registered.";
//       } else if (response.status === 403) {
//         message = "Permission denied to register.";
//       } else {
//         message = errorText || "Unknown server error.";
//       }
//       throw new Error(message);
//     }

//     const data = await response.json();
//     const { orderToken, orderId } = data;

//     if (!orderToken || !orderId) {
//       throw new Error("Missing payment token or order ID from server.");
//     }

//     console.log("✅ Order Token:", orderToken);
//     console.log("✅ Order ID:", orderId);

//     setRegistrationStatus("Redirecting to payment...");

//     const cashfree = new (window as any).Cashfree({ mode: "sandbox" });

//     if (typeof cashfree.checkout !== "function") {
//       throw new Error("Cashfree checkout method not available in SDK.");
//     }

//     await cashfree.checkout({
//       paymentSessionId: orderToken,
//       returnUrl: `http://localhost:3000/payment-status?order_id=${orderId}`,
//     });
//   } catch (err: any) {
//     console.error("💥 Payment initiation failed:", err);
//     setRegistrationError("Payment failed: " + (err.message || "Unknown error"));
//   } finally {
//     setRegistrationLoading(false);
//   }
// };

//   // Debug container presence
//   useEffect(() => {
//     const container = document.querySelector("#cashfree-drop-container");
//     console.log("Container exists:", !!container);
//     if (containerRef.current) {
//       console.log("Container ref exists:", !!containerRef.current);
//     }
//   }, []);

//   if (error) {
//     return (
//       <div className="text-center py-16">
//         <h3 className="text-xl font-medium text-red-600">Error</h3>
//         <p>{error}</p>
//       </div>
//     );
//   }

//   if (!exam) {
//     return (
//       <div className="text-center py-16">
//         <h3 className="text-xl font-medium text-red-600">Exam Not Found</h3>
//         <p>No exam found for ID: {id}</p>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-gray-50 py-12">
//       <div className="container mx-auto px-4">
//         <div className="bg-white rounded-lg shadow-md overflow-hidden">
//           <ExamHeader
//             title={exam.title || "Untitled Exam"}
//             subject={exam.subject || "Unknown Subject"}
//             image={
//               exam.image ||
//               "https://images.unsplash.com/photo-1509228623518-827b9141b9d2?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80"
//             }
//           />

//           <ExamQuickInfo
//             date={exam.date || "TBD"}
//             duration={exam.duration || "Not specified"}
//             fee={exam.price || "Not specified"}
//             location={exam.location || "Not specified"}
//           />

//           <div id="cashfree-drop-container" className="mt-4 h-64" ref={containerRef} />

//           {(!user || user.role === "user") && (
//             <div className="p-6 border-t border-gray-200">
//               <h3 className="text-xl font-semibold mb-4">Register for Exam</h3>
//               <div className="bg-gray-50 p-4 rounded-lg">
//                 {!user ? (
//                   <div className="p-3 bg-yellow-100 text-yellow-800 rounded-md">
//                     Please login to register for the exam.
//                   </div>
//                 ) : (
//                   <>
//                     <button
//                       onClick={handleRegister}
//                       disabled={registrationLoading || !sdkLoaded}
//                       className={`w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 ${
//                         registrationLoading || !sdkLoaded ? "opacity-50 cursor-not-allowed" : ""
//                       }`}
//                     >
//                       {registrationLoading ? "Registering..." : "Register for Exam"}
//                     </button>
//                     {registrationStatus && (
//                       <div className="mt-4 p-3 bg-green-100 text-green-800 rounded-md">
//                         {registrationStatus}
//                       </div>
//                     )}
//                     {registrationError && (
//                       <div className="mt-4 p-3 bg-red-100 text-red-800 rounded-md">
//                         {registrationError}
//                       </div>
//                     )}
//                   </>
//                 )}
//               </div>
//             </div>
//           )}

//           <div className="p-6">
//             <Tabs value={activeTab} onValueChange={setActiveTab}>
//               <TabsList className="mb-6">
//                 <TabsTrigger value="overview">Overview</TabsTrigger>
//                 <TabsTrigger value="resources">Resources</TabsTrigger>
//                 <TabsTrigger value="faqs">FAQs</TabsTrigger>
//               </TabsList>

//               <TabsContent value="overview">
//                 <ExamOverviewTab
//                   description={exam.description || "No description available"}
//                   eligibility={exam.eligibility || "Not specified"}
//                   registrationDeadline={exam.registrationDeadline || "TBD"}
//                   examDate={exam.date || "TBD"}
//                 />
//               </TabsContent>

//               <TabsContent value="resources">
//                 <ExamResourcesTab examId={id} examData={exam} />
//               </TabsContent>

//               <TabsContent value="faqs">
//                 <ExamFAQsTab />
//               </TabsContent>
//             </Tabs>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default ExamDetailPage;

import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import ExamHeader from "./exams/components/ExamHeader";
import ExamQuickInfo from "./exams/components/ExamQuickInfo";
import ExamOverviewTab from "./exams/components/ExamOverviewTab";
import ExamResourcesTab from "./exams/components/ExamResourcesTab";
import ExamFAQsTab from "./exams/components/ExamFAQsTab";

const getLoggedInUser = () => {
  const userData = localStorage.getItem("user") || sessionStorage.getItem("user");
  try {
    return userData ? JSON.parse(userData) : null;
  } catch (err) {
    console.error("Error parsing user data:", err);
    return null;
  }
};

const ExamDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("overview");
  const [exam, setExam] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);
  const [registrationStatus, setRegistrationStatus] = useState<string | null>(null);
  const [registrationError, setRegistrationError] = useState<string | null>(null);
  const [registrationLoading, setRegistrationLoading] = useState(false);
  const [sdkLoaded, setSdkLoaded] = useState(false);

  const [isAlreadyRegistered, setIsAlreadyRegistered] = useState(false);

  useEffect(() => {
    const fetchExam = async () => {
      try {
        setLoading(true);
        const res = await fetch(`http://localhost:9595/api/exams/${id}`);
        if (!res.ok) throw new Error("Failed to fetch exam details");
        const data = await res.json();
        setExam(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    const u = getLoggedInUser();
    setUser(u);
if (u && id) {
  const checkRegistration = async () => {
    try {
      const res = await fetch(`http://localhost:9595/api/exam-registration/check?userId=${u.id}&examId=${id}`);
      if (!res.ok) throw new Error("Failed to check registration status");
      const data = await res.json();
      setIsAlreadyRegistered(data.registered); // ✅ fix: access "registered" from response
    } catch (e) {
      console.error("Registration check failed", e);
    }
  };
  checkRegistration();
}

    if (id) fetchExam();
    else {
      setError("No exam ID provided");
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    const loadCashfreeSDK = async () => {
      if ((window as any).Cashfree) {
        setSdkLoaded(true);
        return;
      }

      const script = document.createElement("script");
      script.src = "https://sdk.cashfree.com/js/v3/cashfree.js";
      script.async = true;
      script.onload = () => {
        if ((window as any).Cashfree) {
          setSdkLoaded(true);
        } else {
          setRegistrationError("Cashfree SDK failed to initialize.");
        }
      };
      script.onerror = () => {
        setRegistrationError("Cashfree SDK failed to load. Please check your connection.");
      };
      document.body.appendChild(script);
    };

    loadCashfreeSDK();
  }, []);

  const handleRegister = async () => {
    if (!user || !user.id) {
      setRegistrationError("Please login to register for the exam.");
      return;
    }

    if (user.role !== "user") {
      setRegistrationError("Only users can register for exams.");
      return;
    }

    if (!(window as any).Cashfree) {
      setRegistrationError("Cashfree SDK not ready. Please wait and try again.");
      return;
    }

    setRegistrationLoading(true);
    setRegistrationError(null);
    setRegistrationStatus(null);

    try {
      const response = await fetch(
        `http://localhost:9595/api/initiate?examId=${id}&userId=${user.id}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        let message = "Failed to register or initiate payment.";
        if (response.status === 400 || errorText.includes("not eligible")) {
          message = "You are not eligible for the exam.";
        } else if (response.status === 409 || errorText.includes("already registered")) {
          message = "You are already registered.";
        } else if (response.status === 403) {
          message = "Permission denied to register.";
        } else {
          message = errorText || "Unknown server error.";
        }
        throw new Error(message);
      }

      const data = await response.json();
      const { orderToken, orderId } = data;

      if (!orderToken || !orderId) {
        throw new Error("Missing payment token or order ID from server.");
      }

      setRegistrationStatus("Redirecting to payment...");

      const cashfree = new (window as any).Cashfree({ mode: "sandbox" });

      if (typeof cashfree.checkout !== "function") {
        throw new Error("Cashfree checkout method not available in SDK.");
      }

      await cashfree.checkout({
        paymentSessionId: orderToken,
        returnUrl: `http://localhost:3000/#/payment-status?order_id=${orderId}`,
        redirectTarget: "_self",
      });

      setTimeout(() => {
        navigate(`/#/payment-status?order_id=${orderId}`);
      }, 2000);
    } catch (err: any) {
      setRegistrationError("Payment failed: " + (err.message || "Unknown error"));
    } finally {
      setRegistrationLoading(false);
    }
  };

  if (error) {
    return (
      <div className="text-center py-16">
        <h3 className="text-xl font-medium text-red-600">Error</h3>
        <p>{error}</p>
      </div>
    );
  }

  if (!exam) {
    return (
      <div className="text-center py-16">
        <h3 className="text-xl font-medium text-red-600">Exam Not Found</h3>
        <p>No exam found for ID: {id}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4">
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <ExamHeader
            title={exam.title || "Untitled Exam"}
            subject={exam.subject || "Unknown Subject"}
            image={exam.image || "https://images.unsplash.com/photo-1509228623518-827b9141b9d2?auto=format&fit=crop&w=800&q=80"}
          />

          <ExamQuickInfo
            date={exam.date || "TBD"}
            duration={exam.duration || "Not specified"}
            fee={exam.price || "Not specified"}
            location={exam.location || "Not specified"}
          />

          {/* <div id="cashfree-drop-container" className="mt-4 h-64" /> */}

          {(!user || user.role === "user") && (
            <div className="p-6 border-t border-gray-200">
              <h3 className="text-xl font-semibold mb-4">Register for Exam</h3>
              <div className="bg-gray-50 p-4 rounded-lg">
                {!user ? (
                  <div className="p-3 bg-yellow-100 text-yellow-800 rounded-md">
                    Please login to register for the exam.
                  </div>
                ) : (
                  <>
                   <button
  onClick={handleRegister}
  disabled={registrationLoading || !sdkLoaded || isAlreadyRegistered}
  className={`w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 ${
    registrationLoading || !sdkLoaded || isAlreadyRegistered ? "opacity-50 cursor-not-allowed" : ""
  }`}
>
  {registrationLoading
    ? "Registering..."
    : isAlreadyRegistered
    ? "Already Registered"
    : "Register for Exam"}
</button>
                      
                    {registrationStatus && (
                      <div className="mt-4 p-3 bg-green-100 text-green-800 rounded-md">
                        {registrationStatus}
                      </div>
                    )}
                    {registrationError && (
                      <div className="mt-4 p-3 bg-red-100 text-red-800 rounded-md">
                        {registrationError}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          )}

          <div className="p-6">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="mb-6">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="resources">Resources</TabsTrigger>
                <TabsTrigger value="faqs">FAQs</TabsTrigger>
              </TabsList>

              <TabsContent value="overview">
                <ExamOverviewTab
                  description={exam.description || "No description available"}
                  eligibility={exam.eligibility || "Not specified"}
                  registrationDeadline={exam.registrationDeadline || "TBD"}
                  examDate={exam.date || "TBD"}
                />
              </TabsContent>

              <TabsContent value="resources">
                <ExamResourcesTab examId={id} examData={exam} />
              </TabsContent>

              <TabsContent value="faqs">
                <ExamFAQsTab />
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExamDetailPage;
