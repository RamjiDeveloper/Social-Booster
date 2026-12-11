
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Link as LinkIcon,
  CheckCircle2,
  AlertCircle,
  ShoppingBag,
  Loader2,
  RefreshCw,
  Search,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";

import {
  FaFacebook,
  FaInstagram,
  FaYoutube,
} from "react-icons/fa";

import { apiRequest } from "../../utils/api";

const platformIcons = {
  instagram: FaInstagram,
  facebook: FaFacebook,
  youtube: FaYoutube,
};

const platformOptions = [
  { value: "all", label: "All Platforms" },
  { value: "instagram", label: "Instagram" },
  { value: "youtube", label: "YouTube" },
  { value: "facebook", label: "Facebook" },
  { value: "telegram", label: "Telegram" },
  { value: "twitter", label: "X / Twitter" },
  { value: "other", label: "Other" },
];

const PAGE_SIZE = 10;

const formatPrice = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);

const formatPlatform = (platform = "") => {
  if (platform === "twitter") return "X / Twitter";

  return platform.charAt(0).toUpperCase() + platform.slice(1);
};

export default function NewOrder() {
  const navigate = useNavigate();

  const [services, setServices] = useState([]);
  const [selectedServiceId, setSelectedServiceId] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPlatform, setSelectedPlatform] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  const [quantity, setQuantity] = useState("");
  const [targetUrl, setTargetUrl] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Fetch active services
  const fetchServices = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiRequest("/services");

      const activeServices = (response.services || []).filter(
        (service) => service.isActive
      );

      setServices(activeServices);

      setSelectedServiceId((currentId) => {
        const stillAvailable = activeServices.some(
          (service) => service._id === currentId
        );

        return stillAvailable
          ? currentId
          : activeServices[0]?._id || "";
      });

      setCurrentPage(1);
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

  // Search and platform filtering
  const filteredServices = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    return services.filter((service) => {
      const matchesPlatform =
        selectedPlatform === "all" ||
        service.platform === selectedPlatform;

      const matchesSearch =
        !search ||
        service.name.toLowerCase().includes(search) ||
        (service.description || "").toLowerCase().includes(search);

      return matchesPlatform && matchesSearch;
    });
  }, [services, searchTerm, selectedPlatform]);

  // Pagination
  const totalPages = Math.max(
    1,
    Math.ceil(filteredServices.length / PAGE_SIZE)
  );

  const paginatedServices = useMemo(() => {
    const startIndex = (currentPage - 1) * PAGE_SIZE;

    return filteredServices.slice(
      startIndex,
      startIndex + PAGE_SIZE
    );
  }, [filteredServices, currentPage]);

  const startItem =
    filteredServices.length === 0
      ? 0
      : (currentPage - 1) * PAGE_SIZE + 1;

  const endItem = Math.min(
    currentPage * PAGE_SIZE,
    filteredServices.length
  );

  // Platform counts
  const getPlatformCount = (platform) => {
    if (platform === "all") return services.length;

    return services.filter(
      (service) => service.platform === platform
    ).length;
  };

  // Quantity and pricing
  const parsedQuantity =
    selectedService?.pricingType === "fixed"
      ? 1
      : Number(quantity);

  const isValidQuantity =
    selectedService &&
    Number.isSafeInteger(parsedQuantity) &&
    parsedQuantity >= selectedService.minQuantity &&
    parsedQuantity <= selectedService.maxQuantity;

  const totalAmount = isValidQuantity
    ? selectedService.pricingType === "fixed"
      ? Number(Number(selectedService.pricePerUnit).toFixed(2))
      : Number(
          (
            parsedQuantity *
            Number(selectedService.pricePerUnit)
          ).toFixed(2)
        )
    : 0;

  // URL validation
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

  // Select service
  const handleSelectService = (service) => {
    setSelectedServiceId(service._id);
    setQuantity("");
    setError("");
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
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-8">
          <p className="mb-2 text-sm font-semibold text-purple-400">
            CAMPAIGN MANAGEMENT
          </p>

          <h1 className="text-3xl font-bold md:text-4xl">
            Create New Order
          </h1>

          <p className="mt-2 text-gray-400">
            Search and select a service for your campaign.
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
              Currently there are no active services.
              Please check again later.
            </p>

            {error && (
              <p className="mt-4 text-sm text-red-400">
                {error}
              </p>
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
          <form onSubmit={handleSubmit}>
            <div className="grid items-start gap-6 lg:grid-cols-[1fr_350px]">

              {/* Main Content */}
              <div className="min-w-0 space-y-6">

                {/* Service Browser */}
                <section className="rounded-2xl border border-white/10 bg-[#11111b] p-4 sm:p-6">

                  <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-semibold">
                        1. Choose a Service
                      </h2>

                      <p className="mt-1 text-sm text-gray-500">
                        {services.length} active services available
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={fetchServices}
                      disabled={loading}
                      className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-gray-300 transition hover:border-purple-500 hover:text-white"
                    >
                      <RefreshCw size={14} />
                      Refresh
                    </button>
                  </div>

                  {/* Search */}
                  <div className="relative mb-5">
                    <Search
                      size={19}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                    />

                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(event) => {
                        setSearchTerm(event.target.value);
                        setCurrentPage(1);
                      }}
                      placeholder="Search service by name..."
                      className="w-full rounded-xl border border-white/10 bg-[#09090f] py-3 pl-11 pr-11 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-purple-500"
                    />

                    {searchTerm && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchTerm("");
                          setCurrentPage(1);
                        }}
                        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-gray-400 hover:text-white"
                      >
                        <X size={17} />
                      </button>
                    )}
                  </div>

                  {/* Platform Filters */}
                  <div className="mb-5">
                    <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Filter by platform
                    </p>

                    <div className="flex gap-2 overflow-x-auto pb-2">
                      {platformOptions.map((platform) => {
                        const count = getPlatformCount(platform.value);

                        const active =
                          selectedPlatform === platform.value;

                        return (
                          <button
                            key={platform.value}
                            type="button"
                            onClick={() => {
                              setSelectedPlatform(platform.value);
                              setCurrentPage(1);
                            }}
                            className={`flex shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition ${
                              active
                                ? "border-purple-500 bg-purple-500/15 text-purple-300"
                                : "border-white/10 bg-white/[0.03] text-gray-400 hover:border-purple-500/50 hover:text-white"
                            }`}
                          >
                            {platform.label}

                            <span
                              className={`rounded-md px-1.5 py-0.5 text-[10px] ${
                                active
                                  ? "bg-purple-500/20 text-purple-300"
                                  : "bg-white/10 text-gray-400"
                              }`}
                            >
                              {count}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Results Header */}
                  <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-3">
                    <p className="text-sm font-medium text-gray-300">
                      Available Services
                    </p>

                    <p className="text-xs text-gray-500">
                      {filteredServices.length} results
                    </p>
                  </div>

                  {/* Service List */}
                  <div className="space-y-2">
                    {paginatedServices.length > 0 ? (
                      paginatedServices.map((service) => {
                        const active =
                          selectedServiceId === service._id;

                        const Icon =
                          platformIcons[service.platform];

                        return (
                          <button
                            key={service._id}
                            type="button"
                            onClick={() =>
                              handleSelectService(service)
                            }
                            className={`w-full rounded-xl border p-3 text-left transition sm:p-4 ${
                              active
                                ? "border-purple-500 bg-purple-500/10"
                                : "border-white/10 bg-white/[0.02] hover:border-purple-500/50 hover:bg-white/[0.04]"
                            }`}
                          >
                            <div className="flex items-start gap-3">

                              {/* Platform Icon */}
                              <div
                                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                                  active
                                    ? "bg-purple-500/20 text-purple-300"
                                    : "bg-white/5 text-gray-400"
                                }`}
                              >
                                {Icon ? (
                                  <Icon size={19} />
                                ) : (
                                  <ShoppingBag size={19} />
                                )}
                              </div>

                              {/* Service Details */}
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <h3 className="text-sm font-semibold text-white sm:text-base">
                                    {service.name}
                                  </h3>

                                  {active && (
                                    <CheckCircle2
                                      size={16}
                                      className="text-purple-400"
                                    />
                                  )}
                                </div>

                                <p className="mt-1 text-xs text-purple-300">
                                  {formatPlatform(service.platform)}
                                </p>

                                {service.description && (
                                  <p className="mt-2 line-clamp-2 text-xs leading-5 text-gray-500">
                                    {service.description}
                                  </p>
                                )}
                              </div>

                              {/* Price */}
                              <div className="shrink-0 text-right">
                                <p className="text-sm font-bold text-purple-300">
                                  {formatPrice(service.pricePerUnit)}
                                </p>

                                <p className="mt-1 text-[10px] text-gray-500">
                                  {service.pricingType === "fixed"
                                    ? "Fixed fee"
                                    : "Per unit"}
                                </p>
                              </div>
                            </div>
                          </button>
                        );
                      })
                    ) : (
                      <div className="rounded-xl border border-dashed border-white/10 py-12 text-center">
                        <Search
                          size={30}
                          className="mx-auto mb-3 text-gray-600"
                        />

                        <p className="font-medium text-gray-300">
                          No services found
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          Try another search or platform.
                        </p>

                        <button
                          type="button"
                          onClick={() => {
                            setSearchTerm("");
                            setSelectedPlatform("all");
                            setCurrentPage(1);
                          }}
                          className="mt-4 text-sm font-medium text-purple-400 hover:text-purple-300"
                        >
                          Clear Filters
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Pagination */}
                  {filteredServices.length > 0 && (
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">

                      <p className="text-xs text-gray-500">
                        Showing {startItem}–{endItem} of{" "}
                        {filteredServices.length}
                      </p>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={currentPage === 1}
                          onClick={() =>
                            setCurrentPage((page) =>
                              Math.max(1, page - 1)
                            )
                          }
                          className="rounded-lg border border-white/10 p-2 text-gray-300 transition hover:border-purple-500 disabled:cursor-not-allowed disabled:opacity-30"
                        >
                          <ChevronLeft size={17} />
                        </button>

                        <span className="min-w-16 text-center text-xs text-gray-400">
                          Page {currentPage} of {totalPages}
                        </span>

                        <button
                          type="button"
                          disabled={currentPage >= totalPages}
                          onClick={() =>
                            setCurrentPage((page) =>
                              Math.min(totalPages, page + 1)
                            )
                          }
                          className="rounded-lg border border-white/10 p-2 text-gray-300 transition hover:border-purple-500 disabled:cursor-not-allowed disabled:opacity-30"
                        >
                          <ChevronRight size={17} />
                        </button>
                      </div>
                    </div>
                  )}
                </section>

                {/* Order Details */}
                {selectedService && (
                  <>
                    {/* Quantity */}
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
                        disabled={
                          selectedService.pricingType === "fixed"
                        }
                        onChange={(event) => {
                          setQuantity(event.target.value);
                          setError("");
                        }}
                        placeholder={
                          selectedService.pricingType === "fixed"
                            ? "Fixed quantity: 1"
                            : `Enter ${selectedService.minQuantity} to ${selectedService.maxQuantity}`
                        }
                        className="w-full rounded-xl border border-white/10 bg-[#09090f] px-4 py-3 text-white outline-none transition focus:border-purple-500 disabled:cursor-not-allowed disabled:opacity-60"
                      />

                      <p className="mt-2 text-xs text-gray-500">
                        {selectedService.pricingType === "fixed"
                          ? "This service has a fixed one-time fee."
                          : `Minimum: ${selectedService.minQuantity} · Maximum: ${selectedService.maxQuantity}`}
                      </p>
                    </section>

                    {/* Target URL */}
                    <section className="rounded-2xl border border-white/10 bg-[#11111b] p-5">
                      <h2 className="mb-4 text-lg font-semibold">
                        3. Target URL
                      </h2>

                      <div className="mb-3 flex items-center gap-2 text-sm text-gray-300">
                        <LinkIcon
                          size={17}
                          className="text-purple-400"
                        />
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
                        className="w-full rounded-xl border border-white/10 bg-[#09090f] px-4 py-3 text-white outline-none transition focus:border-purple-500"
                      />

                      <p className="mt-2 text-xs text-gray-500">
                        Enter one valid HTTP or HTTPS URL.
                      </p>
                    </section>
                  </>
                )}

                {/* Error */}
                {error && (
                  <div className="flex gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
                    <AlertCircle size={18} className="shrink-0" />
                    {error}
                  </div>
                )}

                {/* Submit */}
                {selectedService && (
                  <button
                    type="submit"
                    disabled={submitting || !isValidQuantity}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-purple-600 px-6 py-4 font-semibold text-white transition hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {submitting ? (
                      <>
                        <Loader2
                          size={19}
                          className="animate-spin"
                        />
                        Creating Order...
                      </>
                    ) : (
                      <>
                        <ShoppingBag size={19} />
                        Create Order
                      </>
                    )}
                  </button>
                )}
              </div>

              {/* Order Summary */}
              <aside className="h-fit rounded-2xl border border-white/10 bg-[#11111b] p-5 lg:sticky lg:top-6">
                <h2 className="mb-5 text-xl font-bold">
                  Order Summary
                </h2>

                {selectedService ? (
                  <div className="space-y-4 text-sm">

                    <div className="flex justify-between gap-3">
                      <span className="text-gray-400">
                        Platform
                      </span>

                      <span className="font-medium">
                        {formatPlatform(selectedService.platform)}
                      </span>
                    </div>

                    <div className="flex justify-between gap-3">
                      <span className="text-gray-400">
                        Service
                      </span>

                      <span className="max-w-[65%] text-right font-medium">
                        {selectedService.name}
                      </span>
                    </div>

                    <div className="flex justify-between gap-3">
                      <span className="text-gray-400">
                        Quantity
                      </span>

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
                      <span className="font-semibold">
                        Estimated Total
                      </span>

                      <span className="text-2xl font-bold text-purple-300">
                        {formatPrice(totalAmount)}
                      </span>
                    </div>

                    <div className="rounded-xl border border-purple-500/20 bg-purple-500/10 p-4">
                      <p className="text-sm font-medium text-purple-300">
                        Fulfillment Method
                      </p>

                      <p className="mt-2 text-xs capitalize text-gray-400">
                        {selectedService.fulfillmentMethod?.replace(
                          "_",
                          " "
                        ) || "Manual"}
                      </p>
                    </div>

                    <p className="text-xs leading-5 text-gray-500">
                      Final price is calculated and verified by the
                      backend. Creating an order does not mean campaign
                      delivery has started or that any engagement result
                      is guaranteed.
                    </p>
                  </div>
                ) : (
                  <p className="text-sm text-gray-400">
                    Select a service to see the order summary.
                  </p>
                )}
              </aside>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
