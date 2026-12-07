
import { useCallback, useEffect, useState } from "react";
import {
  Settings,
  Plus,
  RefreshCw,
  Save,
  Edit,
  Power,
  AlertCircle,
  X,
} from "lucide-react";

import { apiRequest } from "../../utils/api";

const initialForm = {
  name: "",
  platform: "instagram",
  description: "",
  pricePerUnit: "",
  minQuantity: "1",
  maxQuantity: "1000",
  fulfillmentMethod: "manual",
};

const formatPrice = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount || 0));

export default function AdminServices() {
  const [services, setServices] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changingId, setChangingId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchServices = useCallback(async () => {
    try {
      setError("");
      setLoading(true);

      const data = await apiRequest("/services/admin/all");

      setServices(data.services || []);
    } catch (err) {
      setError(err.message || "Services load nahi hui.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditingId("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    const price = Number(form.pricePerUnit);
    const min = Number(form.minQuantity);
    const max = Number(form.maxQuantity);

    if (
      !form.name.trim() ||
      !Number.isFinite(price) ||
      price < 0 ||
      !Number.isInteger(min) ||
      !Number.isInteger(max) ||
      min < 1 ||
      max < min
    ) {
      setError("Please enter valid service details and quantity limits.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      platform: form.platform,
      description: form.description.trim(),
      pricePerUnit: price,
      minQuantity: min,
      maxQuantity: max,
      fulfillmentMethod: form.fulfillmentMethod,
    };

    try {
      setSaving(true);

      if (editingId) {
        await apiRequest(`/services/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });

        setSuccess("Service updated successfully.");
      } else {
        await apiRequest("/services", {
          method: "POST",
          body: JSON.stringify(payload),
        });

        setSuccess("Service created successfully.");
      }

      resetForm();
      await fetchServices();
    } catch (err) {
      setError(err.message || "Service save nahi hui.");
    } finally {
      setSaving(false);
    }
  };

  const editService = (service) => {
    setEditingId(service._id);

    setForm({
      name: service.name || "",
      platform: service.platform || "instagram",
      description: service.description || "",
      pricePerUnit: String(service.pricePerUnit ?? ""),
      minQuantity: String(service.minQuantity ?? 1),
      maxQuantity: String(service.maxQuantity ?? 1000),
      fulfillmentMethod: service.fulfillmentMethod || "manual",
    });

    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const toggleStatus = async (service) => {
    try {
      setError("");
      setSuccess("");
      setChangingId(service._id);

      await apiRequest(`/services/${service._id}/status`, {
        method: "PATCH",
        body: JSON.stringify({
          isActive: !service.isActive,
        }),
      });

      setSuccess(
        service.isActive
          ? "Service deactivated successfully."
          : "Service activated successfully."
      );

      await fetchServices();
    } catch (err) {
      setError(err.message || "Service status update nahi hua.");
    } finally {
      setChangingId("");
    }
  };

  const inputClass =
    "w-full rounded-xl border border-white/10 bg-[#09090f] px-4 py-3 text-sm text-white outline-none focus:border-purple-500";

  return (
    <div className="space-y-6 text-white">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-purple-400">
            SERVICE MANAGEMENT
          </p>

          <h1 className="mt-2 text-3xl font-bold">
            Manage Services
          </h1>

          <p className="mt-2 text-sm text-gray-400">
            Create and manage your platform service catalog.
          </p>
        </div>

        <button
          onClick={fetchServices}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#100E1C] px-4 py-3 text-sm hover:bg-white/10 disabled:opacity-50"
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-[#100E1C] p-5">
          <p className="text-sm text-gray-400">Total Services</p>
          <h2 className="mt-2 text-3xl font-bold">
            {services.length}
          </h2>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#100E1C] p-5">
          <p className="text-sm text-gray-400">Active Services</p>
          <h2 className="mt-2 text-3xl font-bold text-green-400">
            {services.filter((service) => service.isActive).length}
          </h2>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#100E1C] p-5">
          <p className="text-sm text-gray-400">Inactive Services</p>
          <h2 className="mt-2 text-3xl font-bold text-red-400">
            {services.filter((service) => !service.isActive).length}
          </h2>
        </div>
      </div>

      {/* Messages */}
      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-sm text-green-300">
          {success}
        </div>
      )}

      {/* Add / Edit Form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-white/10 bg-[#100E1C] p-5"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-semibold">
            {editingId ? "Edit Service" : "Add New Service"}
          </h2>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="flex items-center gap-2 text-sm text-gray-400 hover:text-white"
            >
              <X size={17} />
              Cancel
            </button>
          )}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm text-gray-400">
              Service Name
            </label>

            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Example: Instagram Campaign Promotion"
              className={inputClass}
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-gray-400">
              Platform
            </label>

            <select
              name="platform"
              value={form.platform}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="instagram">Instagram</option>
              <option value="facebook">Facebook</option>
              <option value="youtube">YouTube</option>
              <option value="telegram">Telegram</option>
              <option value="twitter">Twitter / X</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm text-gray-400">
              Price Per Unit (₹)
            </label>

            <input
              type="number"
              name="pricePerUnit"
              value={form.pricePerUnit}
              onChange={handleChange}
              min="0"
              step="0.01"
              placeholder="Enter price"
              className={inputClass}
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-gray-400">
              Fulfillment Method
            </label>

            <select
              name="fulfillmentMethod"
              value={form.fulfillmentMethod}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="manual">Manual</option>
              <option value="official_api">Official API</option>
              <option value="authorized_provider">
                Authorized Provider
              </option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm text-gray-400">
              Minimum Quantity
            </label>

            <input
              type="number"
              name="minQuantity"
              value={form.minQuantity}
              onChange={handleChange}
              min="1"
              className={inputClass}
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-gray-400">
              Maximum Quantity
            </label>

            <input
              type="number"
              name="maxQuantity"
              value={form.maxQuantity}
              onChange={handleChange}
              min="1"
              className={inputClass}
              required
            />
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm text-gray-400">
            Description
          </label>

          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows="3"
            placeholder="Describe this service..."
            className={inputClass}
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-purple-600 px-5 py-3 font-semibold hover:bg-purple-500 disabled:opacity-50 sm:w-auto"
        >
          {editingId ? <Save size={18} /> : <Plus size={18} />}

          {saving
            ? "Saving..."
            : editingId
              ? "Update Service"
              : "Create Service"}
        </button>
      </form>

      {/* Service List */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">
          All Services
        </h2>

        {loading ? (
          <div className="py-12 text-center text-gray-400">
            Loading services...
          </div>
        ) : services.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#100E1C] py-16 text-center">
            <Settings
              size={38}
              className="mx-auto text-gray-500"
            />

            <p className="mt-4 font-semibold">
              No services found
            </p>

            <p className="mt-1 text-sm text-gray-500">
              Create your first service using the form above.
            </p>
          </div>
        ) : (
          services.map((service) => (
            <div
              key={service._id}
              className="rounded-2xl border border-white/10 bg-[#100E1C] p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h3 className="text-lg font-semibold">
                    {service.name}
                  </h3>

                  <p className="mt-1 text-sm capitalize text-purple-300">
                    {service.platform}
                  </p>

                  <p className="mt-2 text-sm text-gray-400">
                    {service.description || "No description"}
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs ${
                    service.isActive
                      ? "bg-green-500/10 text-green-400"
                      : "bg-red-500/10 text-red-400"
                  }`}
                >
                  {service.isActive ? "Active" : "Inactive"}
                </span>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <p className="text-xs text-gray-500">
                    Price Per Unit
                  </p>
                  <p className="mt-1 font-semibold text-green-400">
                    {formatPrice(service.pricePerUnit)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">
                    Minimum Quantity
                  </p>
                  <p className="mt-1 font-medium">
                    {service.minQuantity}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">
                    Maximum Quantity
                  </p>
                  <p className="mt-1 font-medium">
                    {Number(service.maxQuantity).toLocaleString("en-IN")}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">
                    Fulfillment
                  </p>
                  <p className="mt-1 text-sm capitalize">
                    {service.fulfillmentMethod.replace("_", " ")}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-3 border-t border-white/10 pt-5">
                <button
                  onClick={() => editService(service)}
                  className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm hover:bg-white/5"
                >
                  <Edit size={16} />
                  Edit
                </button>

                <button
                  onClick={() => toggleStatus(service)}
                  disabled={changingId === service._id}
                  className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm disabled:opacity-50 ${
                    service.isActive
                      ? "border border-red-500/30 text-red-400 hover:bg-red-500/10"
                      : "border border-green-500/30 text-green-400 hover:bg-green-500/10"
                  }`}
                >
                  <Power size={16} />
                  {changingId === service._id
                    ? "Updating..."
                    : service.isActive
                      ? "Deactivate"
                      : "Activate"}
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
