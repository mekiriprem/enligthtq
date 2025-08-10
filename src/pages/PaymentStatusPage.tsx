import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

interface PaymentStatus {
  order_status: string;
  payment_status: string;
  payment_mode: string;
  payment_time: string;
  error?: string;
  message?: string;
}

const PaymentStatusPage: React.FC = () => {
  const location = useLocation();
  const [status, setStatus] = useState<PaymentStatus | null>(null);
  const [loading, setLoading] = useState(true);

  const getOrderIdFromQuery = () => {
    const params = new URLSearchParams(location.search);
    return params.get("order_id");
  };

  const checkStatus = async (orderId: string) => {
    try {
      const response = await fetch(`http://localhost:9595/api/check-payment-status/${orderId}`);
      const data = await response.json();

      if (!response.ok) {
        setStatus({
          order_status: "UNKNOWN",
          payment_status: "UNKNOWN",
          payment_mode: "",
          payment_time: "",
          ...data,
        });
      } else {
        setStatus(data);
      }
    } catch (error) {
      setStatus({
        order_status: "UNKNOWN",
        payment_status: "UNKNOWN",
        payment_mode: "",
        payment_time: "",
        error: "Failed to fetch payment status",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const orderId = getOrderIdFromQuery();
    if (!orderId) {
      setStatus({
        order_status: "UNKNOWN",
        payment_status: "UNKNOWN",
        payment_mode: "",
        payment_time: "",
        error: "Order ID missing",
      });
      setLoading(false);
      return;
    }

    checkStatus(orderId);

    const interval = setInterval(() => {
      if (
        !status ||
        status.payment_status === "PENDING" ||
        status.payment_status === "ACTIVE"
      ) {
        setLoading(true);
        checkStatus(orderId);
      } else {
        clearInterval(interval); // stop polling on SUCCESS or FAILED
      }
    }, 10000); // every 10 seconds

    return () => clearInterval(interval);
  }, [location.search, status?.payment_status]);

  if (loading) {
    return <div className="p-6 text-center text-blue-600 font-semibold">🔄 Checking payment status...</div>;
  }

  if (status?.error) {
    return (
      <div className="p-6 text-center text-red-600">
        <h2 className="text-xl font-bold">❌ Error</h2>
        <p>{status.message || status.error}</p>
      </div>
    );
  }

  const statusColor =
    status?.payment_status === "SUCCESS"
      ? "text-green-600"
      : status?.payment_status === "FAILED"
      ? "text-red-600"
      : "text-yellow-600";

  return (
    <div className="p-6 max-w-xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">🧾 Payment Status</h2>
      <div className="bg-white shadow-lg rounded-xl p-6 border border-gray-200 space-y-4">
        <div>
          <span className="font-semibold">Order ID:</span> {getOrderIdFromQuery()}
        </div>
        <div>
          <span className="font-semibold">Order Status:</span>{" "}
          <span className={statusColor}>{status?.order_status}</span>
        </div>
        <div>
          <span className="font-semibold">Payment Status:</span>{" "}
          <span className={statusColor}>{status?.payment_status}</span>
        </div>
        <div>
          <span className="font-semibold">Payment Mode:</span>{" "}
          {status?.payment_mode || "Awaiting payment"}
        </div>
        <div>
          <span className="font-semibold">Payment Time:</span>{" "}
          {status?.payment_time
            ? new Date(status.payment_time).toLocaleString()
            : "Awaiting payment"}
        </div>

        {(status?.payment_status === "PENDING" || status?.payment_status === "ACTIVE") && (
          <div className="text-yellow-600 font-semibold">
            ⏳ Payment is still processing. Please wait or refresh in a few moments.
          </div>
        )}

        {status?.payment_status === "FAILED" && (
          <div className="text-red-600 font-semibold">
            ❌ Payment Failed. You may retry the transaction.
          </div>
        )}

        {status?.payment_status === "SUCCESS" && (
          <div className="text-green-600 font-semibold">
            ✅ Payment Successful! Thank you.
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentStatusPage;
