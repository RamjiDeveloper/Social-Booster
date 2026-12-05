
import { useCallback, useEffect, useState } from "react";
import {
  ShoppingBag,
  RefreshCw,
  ExternalLink,
  Save,
  AlertCircle,
} from "lucide-react";
import { apiRequest } from "../../utils/api";

const statuses = [
  "Pending",
  "Processing",
  "In Progress",
  "Completed",
  "Cancelled",
  "Failed",
];

const formatPrice = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount || 0));

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState("");
  const [error, setError] = useState("");
  const [deliveredValues, setDeliveredValues] = useState({});

  const fetchOrders = useCallback(async () => {
    try {
      setError("");
      setLoading(true);

      const data = await apiRequest("/orders/admin/all");

      const orderList = Array.isArray(data)
        ? data
        : data.orders || [];

      setOrders(orderList);

      const values = {};
      orderList.forEach((order) => {
        values[order.orderId] = order.delivered || 0;
      });

      setDeliveredValues(values);
    } catch (err) {
      setError(err.message || "Orders load nahi ho paye.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const updateOrder = async (order) => {
    const delivered = Number(deliveredValues[order.orderId]);

    if (
      !Number.isInteger(delivered) ||
      delivered < 0 ||
      delivered > order.quantity
    ) {
      setError(
        `Delivered quantity 0 se ${order.quantity} ke beech honi chahiye.`
      );
      return;
    }

    try {
      setError("");
      setSavingId(order.orderId);

      const data = await apiRequest(
        `/orders/admin/${order.orderId}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            status: order.status,
            delivered,
          }),
        }
      );

      const updatedOrder = data.order;

      setOrders((previous) =>
        previous.map((item) =>
          item.orderId === order.orderId
            ? updatedOrder || { ...item, delivered }
            : item
        )
      );

      setDeliveredValues((previous) => ({
        ...previous,
        [order.orderId]: updatedOrder?.delivered ?? delivered,
      }));
    } catch (err) {
      setError(err.message || "Order update nahi hua.");
    } finally {
      setSavingId("");
    }
  };

  const changeStatus = (orderId, status) => {
    setOrders((previous) =>
      previous.map((order) =>
        order.orderId === orderId
          ? { ...order, status }
          : order
      )
    );
  };

  return (
    <div className="space-y-6 text-white">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-purple-400">
            ORDER MANAGEMENT
          </p>
          <h1 className="mt-2 text-3xl font-bold">
            All Orders
          </h1>
          <p className="mt-2 text-sm text-gray-400">
            Manage customer orders and delivery progress.
          </p>
        </div>

        <button
          onClick={fetchOrders}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#100E1C] px-4 py-3 text-sm hover:bg-white/10 disabled:opacity-50"
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <div className="rounded-2xl border border-white/10 bg-[#100E1C] p-5">
        <p className="text-sm text-gray-400">Total Orders</p>
        <h2 className="mt-2 text-3xl font-bold">
          {orders.length}
        </h2>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {loading ? (
        <div className="py-12 text-center text-gray-400">
          Loading orders...
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#100E1C] py-16 text-center">
          <ShoppingBag
            size={38}
            className="mx-auto text-gray-500"
          />
          <p className="mt-4 font-semibold">No orders found</p>
          <p className="mt-1 text-sm text-gray-500">
            Customer orders will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.orderId}
              className="rounded-2xl border border-white/10 bg-[#100E1C] p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="font-semibold text-purple-300">
                    {order.orderId}
                  </p>
                  <h3 className="mt-2 text-lg font-semibold">
                    {order.service}
                  </h3>
                  <p className="mt-1 text-sm text-gray-400">
                    {order.platform}
                  </p>
                </div>

                <span className="rounded-full bg-purple-500/10 px-3 py-1 text-xs text-purple-300">
                  {order.status}
                </span>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <p className="text-xs text-gray-500">Customer</p>
                  <p className="mt-1 text-sm font-medium">
                    {order.customer?.name || "Unknown"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Email</p>
                  <p className="mt-1 break-all text-sm">
                    {order.customer?.email || "N/A"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Quantity</p>
                  <p className="mt-1 text-sm font-medium">
                    {Number(order.quantity).toLocaleString("en-IN")}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Order Amount</p>
                  <p className="mt-1 text-sm font-semibold text-green-400">
                    {formatPrice(order.totalAmount)}
                  </p>
                </div>
              </div>

              <div className="mt-4">
                <p className="text-xs text-gray-500">Target URL</p>
                <a
                  href={order.targetUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 inline-flex max-w-full items-center gap-2 break-all text-sm text-blue-400 hover:underline"
                >
                  {order.targetUrl}
                  <ExternalLink size={14} />
                </a>
              </div>

              <div className="mt-5 grid gap-4 border-t border-white/10 pt-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm text-gray-400">
                    Update Status
                  </label>

                  <select
                    value={order.status}
                    onChange={(event) =>
                      changeStatus(order.orderId, event.target.value)
                    }
                    className="w-full rounded-xl border border-white/10 bg-[#09090f] px-4 py-3 text-white outline-none focus:border-purple-500"
                  >
                    {statuses.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm text-gray-400">
                    Delivered Quantity
                  </label>

                  <input
                    type="number"
                    min="0"
                    max={order.quantity}
                    value={deliveredValues[order.orderId] ?? 0}
                    onChange={(event) =>
                      setDeliveredValues((previous) => ({
                        ...previous,
                        [order.orderId]: event.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-white/10 bg-[#09090f] px-4 py-3 text-white outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <button
                onClick={() => updateOrder(order)}
                disabled={savingId === order.orderId}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-purple-600 px-4 py-3 text-sm font-semibold hover:bg-purple-500 disabled:opacity-50 sm:w-auto"
              >
                <Save size={17} />
                {savingId === order.orderId
                  ? "Saving..."
                  : "Save Changes"}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
