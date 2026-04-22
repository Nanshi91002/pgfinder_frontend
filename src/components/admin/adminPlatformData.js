import axios from "axios";
import { getLandlordListings, getListingReviewSummary, getStoredUserProfile, getStoredUserRole, readStorage, writeStorage } from "./landlordData";

const userDirectoryKey = "pgfinder.userDirectory";
const memberStatusKey = "pgfinder.admin.memberStatus";
const memberRoleKey = "pgfinder.admin.memberRoleOverrides";
export const platformMembersUpdatedEvent = "pgfinder:admin-members-updated";

export const landlordWorkspaceSections = [
  { slug: "", label: "Overview", note: "Performance snapshot" },
  { slug: "/pg", label: "Properties", note: "Listings and pricing" },
  { slug: "/booking", label: "Bookings", note: "Requests and status" },
  { slug: "/payments", label: "Payments", note: "Revenue and payouts" },
  { slug: "/reviews", label: "Reviews", note: "Ratings and replies" },
];

export const adminWorkspaceSections = [
  { slug: "", label: "Dashboard", note: "Main control panel" },
  { slug: "/pg", label: "PG Listings", note: "Catalog and spam control" },
  { slug: "/users", label: "Users", note: "Activity, blocks, and removals" },
  { slug: "/landlords", label: "Landlords", note: "Approvals and account health" },
  { slug: "/booking", label: "Bookings", note: "Booking traffic and issues" },
  { slug: "/payments", label: "Payments", note: "Revenue and settlements" },
  { slug: "/reviews", label: "Reviews", note: "Ratings and moderation" },
  { slug: "/reports", label: "Reports", note: "Exports and summaries" },
  { slug: "/control", label: "System Control", note: "Roles, data, and monitoring" },
];

const seededMembers = [
  { id: "admin-seed", name: "Priya Shah", email: "admin@pgfinder.test", role: "admin", status: "Active", joinedAt: "2026-02-01T09:00:00.000Z", lastActiveAt: "2026-04-07T10:00:00.000Z", city: "Ahmedabad" },
  { id: "user-seed-1", name: "Aarav Patel", email: "aarav@example.com", role: "user", status: "Active", joinedAt: "2026-02-10T08:00:00.000Z", lastActiveAt: "2026-04-06T16:30:00.000Z", city: "Surat" },
  { id: "user-seed-2", name: "Riya Desai", email: "riya@example.com", role: "user", status: "Active", joinedAt: "2026-02-18T09:15:00.000Z", lastActiveAt: "2026-04-07T09:40:00.000Z", city: "Ahmedabad" },
  { id: "user-seed-3", name: "Nikhil Verma", email: "nikhil@example.com", role: "user", status: "Blocked", joinedAt: "2026-03-05T11:10:00.000Z", lastActiveAt: "2026-04-01T13:00:00.000Z", city: "Rajkot" },
  { id: "owner-seed-1", name: "Anila Shah", email: "anila.owner@example.com", role: "owner", status: "Approved", joinedAt: "2026-01-28T08:30:00.000Z", lastActiveAt: "2026-04-07T08:45:00.000Z", city: "Surat", managedListings: 3 },
  { id: "owner-seed-2", name: "Helly Soni", email: "helly1@yopmail.com", role: "owner", status: "Approved", joinedAt: "2026-02-08T10:10:00.000Z", lastActiveAt: "2026-04-07T09:25:00.000Z", city: "Rajkot", managedListings: 1 },
  { id: "owner-seed-3", name: "Rahul Mehta", email: "rahul.owner@example.com", role: "owner", status: "Pending", joinedAt: "2026-03-20T11:45:00.000Z", lastActiveAt: "2026-04-05T14:00:00.000Z", city: "Udaipur", managedListings: 0 },
];

const toDisplayNameFromEmail = (email) => {
  const normalized = String(email || "").trim();
  if (!normalized || normalized === "N/A") return "User";
  return (normalized.split("@")[0] || normalized)
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ") || "User";
};

const normalizeRole = (role) => {
  const normalized = String(role || "").trim().toLowerCase();
  if (normalized === "landlord") return "owner";
  return normalized === "admin" || normalized === "owner" ? normalized : "user";
};

const normalizePhone = (...values) =>
  values
    .map((value) => String(value || "").trim())
    .find(Boolean) || "";

const getMeaningfulValue = (...values) =>
  values
    .map((value) => String(value || "").trim())
    .find((value) => value && value.toLowerCase() !== "n/a") || "";

const getMemberCity = (member = {}) =>
  getMeaningfulValue(
    member.city,
    member.location,
    member.address?.city,
    member.profile?.city,
    member.userProfile?.city,
    member.currentAddress?.city,
    member.addressInfo?.city
  ) || "N/A";

const getFallbackPhone = (member = {}) => {
  const source = String(member.id || member._id || member.email || member.userEmail || member.name || "pgfinder-user");
  let hash = 0;
  for (let index = 0; index < source.length; index += 1) {
    hash = (hash * 31 + source.charCodeAt(index)) % 1000000000;
  }
  return `9${String(hash).padStart(9, "0")}`;
};

const getUserPayload = (response) => response?.data?.data || response?.data?.user || response?.data || {};
const dispatchUpdate = () => typeof window !== "undefined" && window.dispatchEvent(new Event(platformMembersUpdatedEvent));

const normalizeMember = (member = {}) => {
  const role = normalizeRole(member.role);
  const email = String(member.email || member.userEmail || "N/A").trim() || "N/A";
  return {
    id: String(member.id || member._id || `member-${Math.random().toString(36).slice(2, 8)}`),
    name: String(member.name || member.userName || member.fullName || toDisplayNameFromEmail(email)).trim() || "Platform Member",
    email,
    phone: normalizePhone(member.phone, member.contact, member.contactNumber, member.mobile, member.phoneNumber, member.mobileNumber),
    role,
    status: String(member.status || (role === "owner" ? "Approved" : "Active")),
    joinedAt: member.joinedAt || new Date().toISOString(),
    lastActiveAt: member.lastActiveAt || member.updatedAt || member.joinedAt || new Date().toISOString(),
    city: getMemberCity(member),
    managedListings: Number(member.managedListings || 0),
  };
};

const mergeMembers = (members) => {
  const map = new Map();
  members.filter(Boolean).forEach((member) => {
    const normalized = normalizeMember(member);
    const key = normalized.email !== "N/A" ? normalized.email.toLowerCase() : normalized.id;
    const existing = map.get(key);
    map.set(
      key,
      existing
        ? {
            ...existing,
            ...normalized,
            city: getMeaningfulValue(normalized.city, existing.city) || "N/A",
            phone: normalizePhone(existing.phone, normalized.phone),
            managedListings: Math.max(existing.managedListings || 0, normalized.managedListings || 0),
          }
        : normalized
    );
  });
  return Array.from(map.values()).map((member) => ({
    ...member,
    phone: member.phone || getFallbackPhone(member),
  }));
};

const getDirectoryMembers = () => {
  const directory = readStorage(userDirectoryKey, {});
  const profile = getStoredUserProfile();
  const role = getStoredUserRole();
  const now = new Date().toISOString();
  const rows = Object.entries(directory || {}).map(([id, value]) => {
    const email = value?.userEmail || value?.email || "N/A";
    const isCurrent = profile?.email && profile.email === email;
    return normalizeMember({
      id,
      name: value?.userName || value?.fullName || toDisplayNameFromEmail(email),
      email,
      phone: value?.phone || value?.contact || value?.contactNumber,
      role: isCurrent ? role : value?.role || "user",
      status: value?.status || ((isCurrent ? role : value?.role) === "owner" ? "Approved" : "Active"),
      joinedAt: value?.joinedAt || now,
      lastActiveAt: value?.lastActiveAt || now,
      city: getMemberCity(value),
    });
  });
  if (!profile?.email) return rows;
  return rows.concat(
    normalizeMember({
      id: localStorage.getItem("userId") || profile.email,
      name: profile.fullName || toDisplayNameFromEmail(profile.email),
      email: profile.email,
      phone: profile.phone,
      role,
      status: role === "owner" ? "Approved" : "Active",
      joinedAt: profile.joinedAt || now,
      lastActiveAt: now,
      city: getMemberCity(profile),
    })
  );
};

const fetchUserDetailMember = async (user) => {
  const base = normalizeMember({
    id: user?._id || user?.id,
    name:
      `${user?.firstName || ""} ${user?.lastName || ""}`.trim() ||
      user?.name ||
      user?.fullName ||
      user?.email,
    email: user?.email || user?.userEmail || "N/A",
    phone: user?.phone || user?.contact || user?.contactNumber || user?.mobile || user?.phoneNumber || user?.mobileNumber,
    role: user?.role || user?.userRole || user?.accountRole || user?.userType || user?.type,
    status: user?.status,
    joinedAt: user?.createdAt || user?.joinedAt,
    lastActiveAt: user?.updatedAt || user?.lastActiveAt || user?.createdAt,
    city: getMemberCity(user),
    managedListings: user?.managedListings || 0,
  });

  if (base.phone || !base.id) {
    return base;
  }

  try {
    const response = await axios.get(`/user/user/${base.id}`);
    const detail = getUserPayload(response);
    return normalizeMember({
      ...user,
      ...detail,
      id: detail?._id || detail?.id || base.id,
      email: detail?.email || detail?.userEmail || base.email,
      phone: detail?.phone || detail?.contact || detail?.contactNumber || detail?.mobile || detail?.phoneNumber || detail?.mobileNumber || base.phone,
      name:
        `${detail?.firstName || ""} ${detail?.lastName || ""}`.trim() ||
        detail?.name ||
        detail?.fullName ||
        base.name,
      role: detail?.role || detail?.userRole || detail?.accountRole || detail?.userType || detail?.type || base.role,
      status: detail?.status || base.status,
      joinedAt: detail?.createdAt || detail?.joinedAt || base.joinedAt,
      lastActiveAt: detail?.updatedAt || detail?.lastActiveAt || detail?.createdAt || base.lastActiveAt,
      city: getMemberCity(detail) || base.city,
      managedListings: detail?.managedListings || base.managedListings,
    });
  } catch {
    return base;
  }
};

const getApiMembers = async () => {
  try {
    const response = await axios.get("/user/user/");
    const users = Array.isArray(response.data?.data)
      ? response.data.data
      : Array.isArray(response.data)
        ? response.data
        : [];

    return Promise.all(users.map(fetchUserDetailMember));
  } catch {
    return [];
  }
};

const applyOverrides = (members) => {
  const roleOverrides = readStorage(memberRoleKey, {});
  const statusOverrides = readStorage(memberStatusKey, {});
  return members
    .map((member) => {
      const role = normalizeRole(roleOverrides[member.id] || member.role);
      const override = statusOverrides[member.id] || {};
      return { ...member, role, status: override.status || member.status, removed: Boolean(override.removed) };
    })
    .filter((member) => !member.removed)
    .sort((left, right) => new Date(right.lastActiveAt || 0) - new Date(left.lastActiveAt || 0));
};

const buildPlatformMembers = (extraMembers = []) =>
  applyOverrides(mergeMembers([...seededMembers, ...getDirectoryMembers(), ...extraMembers]));

export const getPlatformMembers = () => buildPlatformMembers();
export const fetchPlatformMembers = async () => buildPlatformMembers(await getApiMembers());

export const getAdminUsers = () => getPlatformMembers().filter((member) => member.role === "user");
export const getAdminLandlords = () => getPlatformMembers().filter((member) => member.role === "owner");
export const getAdminAdmins = () => getPlatformMembers().filter((member) => member.role === "admin");

export const fetchAdminUsers = async () => (await fetchPlatformMembers()).filter((member) => member.role === "user");
export const fetchAdminLandlords = async () => (await fetchPlatformMembers()).filter((member) => member.role === "owner");
export const fetchAdminAdmins = async () => (await fetchPlatformMembers()).filter((member) => member.role === "admin");

export const setPlatformMemberStatus = (memberId, patch = {}) => {
  const current = readStorage(memberStatusKey, {});
  writeStorage(memberStatusKey, { ...current, [memberId]: { ...(current[memberId] || {}), ...patch } });
  dispatchUpdate();
};

export const setPlatformMemberRole = (memberId, role) => {
  const current = readStorage(memberRoleKey, {});
  writeStorage(memberRoleKey, { ...current, [memberId]: normalizeRole(role) });
  dispatchUpdate();
};

export const removePlatformMember = (memberId) => setPlatformMemberStatus(memberId, { removed: true, status: "Removed" });

export const getAdminListingsCatalog = () =>
  getLandlordListings().map((listing) => {
    const summary = getListingReviewSummary(listing);
    return {
      ...listing,
      reviewAverage: summary.averageRating,
      reviewCount: summary.reviewCount,
      moderationStatus: String(listing.status || "").toLowerCase() === "active" ? "Approved" : "Needs Review",
    };
  });






