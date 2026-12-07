
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Link as LinkIcon,
  CheckCircle2,
  AlertCircle,
  Wallet,
  ShoppingBag,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { FaFacebook, FaInstagram, FaYoutube } from "react-icons/fa";
import { apiRequest } from "../../utils/api";

const platformIcons = {
  instagram: FaInstagram,
  facebook: FaFacebook,
  youtube: FaYoutube,
};

const formatPrice = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount || 0);

const formatPlatform = (platform = "") =>
  platform.charAt(0).toUpperCase() + platform.slice(1);

export default function NewOrder() {
  const navigate = useNavigate();

  const [services, setServices] = useState([]);
  const [selectedServiceId, setSelectedServiceId] = useState("");
  const [quantity, setQuantity] = useState("");
  const [targetUrl, setTargetUrl] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Fetch active services from backend
  const fetchServices = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiRequest("/services");

      const activeServices = (response.services || []).filter(
        (service) => service.isActive
      );

      setServices(activeServices);

      if (activeServices.length > 0) {
        setSelectedServiceId((currentId) => {
          const stillAvailable = activeServices.some(
            (service) => service._id === currentId
          );

          return stillAvailable
            ? currentId
            : activeServices[0]._id;
        });
      } else {
        setSelectedServiceId("");
      }
    } catch (err) {
      console.error("FETCH SERVICES ERROR:", err);
      setError(err.message || "Services load nahi ho payi.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  // Selected service
  const selectedService = useMemo(
    () =>
      services.find(
        (service) => service._id === selectedServiceId
      ) || null,
    [services, selectedServiceId]
  );

  const parsedQuantity =
  selectedService?.pricingType === "fixed"
    ? 1
    : Number(quantity);

  const isValidQuantity =
  selectedService &&
  Number.isSafeInteger(parsedQuantity) &&
  parsedQuantity >= selectedService.minQuantity &&
  parsedQuantity <= selectedService.maxQuantity;

  // Price is only an estimate here.
  // Backend independently calculates the final amount.
 const totalAmount = isValidQuantity
  ? selectedService.pricingType === "fixed"
    ? Number(selectedService.pricePerUnit.toFixed(2))
    : Number(
        (parsedQuantity * selectedService.pricePerUnit).toFixed(2)
      )
  : 0;

  const validateUrl = (value) => {
    try {
      const parsed = new URL(value);

      return (
        ["http:", "https:"].includes(parsed.protocol) &&
        Boolean(parsed.hostname)
      );
    } catch {
      return false;
    }
  };

  // Create order
  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!selectedService) {
      setError("Please select an available service.");
      return;
    }

    if (!isValidQuantity) {
      setError(
        `Quantity ${selectedService.minQuantity} aur ${selectedService.maxQuantity} ke beech honi chahiye.`
      );
      return;
    }

    if (!targetUrl.trim() || !validateUrl(targetUrl.trim())) {
      setError("Please enter a valid HTTP or HTTPS URL.");
      return;
    }

    try {
      setSubmitting(true);

      // Only send trusted identifiers and customer inputs.
      // Never send price or platform from frontend.
      await apiRequest("/orders", {
        method: "POST",
        body: JSON.stringify({
          serviceId: selectedService._id,
          targetUrl: targetUrl.trim(),
          quantity: parsedQuantity,
        }),
      });

      navigate("/dashboard/orders", {
        state: { orderCreated: true },
      });
    } catch (err) {
      console.error("ORDER CREATE ERROR:", err);
      setError(
        err.message || "Order create nahi ho paya. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const PlatformIcon = selectedService
    ? platformIcons[selectedService.platform]
    : null;

  return (
    <div className="min-h-screen bg-[#09090f] px-4 py-8 text-white md:px-8">
      <div className="mx-auto max-w-6xl">

        {/* Header */}
        <div className="mb-8">
          <p className="mb-2 text-sm font-semibold text-purple-400">
            CAMPAIGN MANAGEMENT
          </p>

          <h1 className="text-3xl font-bold md:text-4xl">
            Create New Order
          </h1>

          <p className="mt-2 text-gray-400">
            Select an available service and submit your campaign details.
          </p>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="flex min-h-[300px] items-center justify-center gap-3 text-gray-400">
            <Loader2 className="animate-spin" size={24} />
            Loading available services...
          </div>
        ) : services.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#11111b] p-8 text-center">
            <ShoppingBag
              size={40}
              className="mx-auto mb-4 text-gray-500"
            />

            <h2 className="text-xl font-semibold">
              No Services Available
            </h2>

            <p className="mt-2 text-sm text-gray-400">
              Currently there are no active services. Please check again later.
            </p>

            {error && (
              <p className="mt-4 text-sm text-red-400">{error}</p>
            )}

            <button
              type="button"
              onClick={fetchServices}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-purple-600 px-5 py-3 font-medium hover:bg-purple-500"
            >
              <RefreshCw size={17} />
              Refresh Services
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="grid gap-6 lg:grid-cols-[1fr_340px]"
          >
            {/* Main Form */}
            <div className="space-y-6">

              {/* Service Selection */}
              <section className="rounded-2xl border border-white/10 bg-[#11111b] p-5">
                <h2 className="mb-4 text-lg font-semibold">
                  1. Select Service
                </h2>

                <div className="grid gap-3 sm:grid-cols-2">
                  {services.map((service) => {
                    const active =
                      selectedServiceId === service._id;

                    const Icon =
                      platformIcons[service.platform];

                    return (
                      <button
                        type="button"
                        key={service._id}
                        onClick={() => {
                          setSelectedServiceId(service._id);
                          setQuantity("");
                          setError("");
                        }}
                        className={`rounded-xl border p-4 text-left transition ${
                          active
                            ? "border-purple-500 bg-purple-500/15"
                            : "border-white/10 bg-white/[0.03] hover:border-purple-500/50"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            {Icon ? (
                              <Icon
                                size={20}
                                className="text-purple-300"
                              />
                            ) : (
                              <ShoppingBag
                                size={20}
                                className="text-purple-300"
                              />
                            )}

                            <span className="text-sm text-gray-400">
                              {formatPlatform(service.platform)}
                            </span>
                          </div>

                          {active && (
                            <CheckCircle2
                              size={18}
                              className="text-purple-400"
                            />
                          )}
                        </div>

                        <h3 className="mt-3 font-semibold">
                          {service.name}
                        </h3>

                        {service.description && (
                          <p className="mt-2 text-xs leading-5 text-gray-400">
                            {service.description}
                          </p>
                        )}

                        <p className="mt-3 text-sm font-semibold text-purple-300">
  {formatPrice(service.pricePerUnit)}
  {service.pricingType === "fixed" ? " / fixed fee" : " / unit"}
</p>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Quantity */}
              {selectedService && (
                <section className="rounded-2xl border border-white/10 bg-[#11111b] p-5">
                  <h2 className="mb-4 text-lg font-semibold">
                    2. Enter Quantity
                  </h2>

                  <label className="mb-2 block text-sm text-gray-300">
                    Quantity
                  </label>

                  <input
                    type="number"
                    min={selectedService.minQuantity}
                    max={selectedService.maxQuantity}
                    step="1"
                    value={
  selectedService.pricingType === "fixed"
    ? "1"
    : quantity
}
disabled={selectedService.pricingType === "fixed"}
                    onChange={(event) => {
                      setQuantity(event.target.value);
                      setError("");
                    }}
                    placeholder={
  selectedService.pricingType === "fixed"
    ? "Fixed quantity: 1"
    : `Enter ${selectedService.minQuantity} to ${selectedService.maxQuantity}`
}
                    className="w-full rounded-xl border border-white/10 bg-[#09090f] px-4 py-3 text-white outline-none focus:border-purple-500"
                  />

                  <p className="mt-2 text-xs text-gray-500">
                    Minimum:{" "}
                    {selectedService.minQuantity.toLocaleString("en-IN")}
                    {" · "}
                    Maximum:{" "}
                    {selectedService.maxQuantity.toLocaleString("en-IN")}
                  </p>
                </section>
              )}

              {/* Target URL */}
              <section className="rounded-2xl border border-white/10 bg-[#11111b] p-5">
                <h2 className="mb-4 text-lg font-semibold">
                  3. Target URL
                </h2>

                <div className="mb-3 flex items-center gap-2 text-sm text-gray-300">
                  <LinkIcon size={17} className="text-purple-400" />
                  Public content, profile or campaign URL
                </div>

                <input
                  type="url"
                  value={targetUrl}
                  onChange={(event) => {
                    setTargetUrl(event.target.value);
                    setError("");
                  }}
                  placeholder="https://www.instagram.com/..."
                  maxLength={2048}
                  className="w-full rounded-xl border border-white/10 bg-[#09090f] px-4 py-3 text-white outline-none focus:border-purple-500"
                />

                <p className="mt-2 text-xs text-gray-500">
                  Enter one valid HTTP or HTTPS URL.
                </p>
              </section>

              {/* Error */}
              {error && (
                <div className="flex gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
                  <AlertCircle size={18} className="shrink-0" />
                  {error}
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={submitting || !selectedService}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-purple-600 px-6 py-4 font-semibold text-white transition hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <Loader2 size={19} className="animate-spin" />
                    Creating Order...
                  </>
                ) : (
                  <>
                    <ShoppingBag size={19} />
                    Create Order
                  </>
                )}
              </button>
            </div>

            {/* Order Summary */}
            <aside className="h-fit rounded-2xl border border-white/10 bg-[#11111b] p-5 lg:sticky lg:top-6">
              <h2 className="mb-5 text-xl font-bold">
                Order Summary
              </h2>

              {selectedService ? (
                <div className="space-y-4 text-sm">
                  <div className="flex justify-between gap-3">
                    <span className="text-gray-400">Platform</span>
                    <span className="font-medium">
                      {formatPlatform(selectedService.platform)}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className="text-gray-400">Service</span>
                    <span className="max-w-[65%] text-right font-medium">
                      {selectedService.name}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className="text-gray-400">Quantity</span>
                    <span className="font-medium">
                      {isValidQuantity
                        ? parsedQuantity.toLocaleString("en-IN")
                        : "—"}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3">
  <span className="text-gray-400">
    {selectedService.pricingType === "fixed"
      ? "Fixed Service Fee"
      : "Price per unit"}
  </span>
  <span>
    {formatPrice(selectedService.pricePerUnit)}
  </span>
</div>

                  <div className="flex items-center justify-between border-t border-white/10 pt-4">
                    <span className="font-semibold">Estimated Total</span>
                    <span className="text-2xl font-bold text-purple-300">
                      {formatPrice(totalAmount)}
                    </span>
                  </div>

                  <div className="rounded-xl border border-purple-500/20 bg-purple-500/10 p-4">
                    <p className="text-sm font-medium text-purple-300">
                      Fulfillment Method
                    </p>

                    <p className="mt-2 text-xs text-gray-500">
  {selectedService.pricingType === "fixed"
    ? "This service has a fixed one-time fee."
    : `Minimum: ${selectedService.minQuantity} · Maximum: ${selectedService.maxQuantity}`}
</p>
                  </div>

                  <p className="text-xs leading-5 text-gray-500">
                    Final price is calculated and verified by the backend.
                    Creating an order does not mean campaign delivery has
                    started or that any engagement result is guaranteed.
                  </p>
                </div>
              ) : (
                <p className="text-sm text-gray-400">
                  Select a service to see the order summary.
                </p>
              )}
            </aside>
          </form>
        )}
      </div>
    </div>
  );
}
