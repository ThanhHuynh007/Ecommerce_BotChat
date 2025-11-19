const Address = require("../models/AddressModel");
const User = require("../models/UserModel");

const sanitizeString = (value, fallback = "") => {
  if (value === undefined || value === null) return fallback;
  if (typeof value === "string") return value.trim();
  return String(value).trim();
};

const formatAddress = (doc) => {
  if (!doc) return null;
  const plain = doc.toObject ? doc.toObject() : { ...doc };
  plain.id = plain._id ? plain._id.toString() : undefined;
  delete plain._id;
  delete plain.__v;
  return plain;
};

const buildResponse = (addresses, address = null) => {
  const normalized = addresses.map(formatAddress);
  const payload = {
    addresses: normalized,
    address: address ? formatAddress(address) : normalized[normalized.length - 1] || null,
    defaultAddress: normalized.find((item) => item?.isDefault) || null,
  };
  return payload;
};

const syncUserDefaultAddress = async (userId) => {
  const defaultAddress = await Address.findOne({ user: userId, isDefault: true }).sort({
    updatedAt: -1,
  });
  const primaryAddress = defaultAddress?.addressLine || "";
  await User.findByIdAndUpdate(userId, { address: primaryAddress });
};

const ensureOnlyOneDefault = async (userId, defaultAddressId) => {
  if (!defaultAddressId) {
    await Address.updateMany({ user: userId }, { $set: { isDefault: false } });
    await syncUserDefaultAddress(userId);
    return;
  }
  await Address.updateMany(
    { user: userId, _id: { $ne: defaultAddressId } },
    { $set: { isDefault: false } }
  );
  await Address.findByIdAndUpdate(defaultAddressId, { $set: { isDefault: true } });
  await syncUserDefaultAddress(userId);
};

const fetchAddressList = async (userId) => {
  return Address.find({ user: userId }).sort({ createdAt: 1 });
};

const createAddress = async (userId, payload = {}) => {
  if (!userId) {
    return { status: "ERR", message: "The userId is required" };
  }
  const user = await User.findById(userId);
  if (!user) {
    return { status: "ERR", message: "The user is not defined" };
  }

  const addressLine = sanitizeString(payload.addressLine || payload.address);
  if (!addressLine) {
    return { status: "ERR", message: "The addressLine is required" };
  }

  const isDefault =
    typeof payload.isDefault === "boolean"
      ? payload.isDefault
      : !(await Address.exists({ user: userId, isDefault: true }));

  const address = await Address.create({
    user: userId,
    label: sanitizeString(payload.label, `Địa chỉ mới`),
    recipientName: sanitizeString(payload.recipientName, user.name || ""),
    phone: sanitizeString(payload.phone, user.phone ? String(user.phone) : ""),
    addressLine,
    city: sanitizeString(payload.city),
    district: sanitizeString(payload.district),
    ward: sanitizeString(payload.ward),
    province: sanitizeString(payload.province),
    country: sanitizeString(payload.country, "Vietnam") || "Vietnam",
    postalCode: sanitizeString(payload.postalCode),
    note: sanitizeString(payload.note),
    isDefault,
  });

  if (isDefault) {
    await ensureOnlyOneDefault(userId, address._id);
  } else {
    await syncUserDefaultAddress(userId);
  }

  const addresses = await fetchAddressList(userId);
  return {
    status: "OK",
    message: "SUCCESS",
    data: buildResponse(addresses, address),
  };
};

const getAddresses = async (userId) => {
  if (!userId) {
    return { status: "ERR", message: "The userId is required" };
  }
  const addresses = await fetchAddressList(userId);
  return {
    status: "OK",
    message: "SUCCESS",
    data: buildResponse(addresses),
  };
};

const updateAddress = async (userId, addressId, payload = {}) => {
  if (!userId || !addressId) {
    return { status: "ERR", message: "The userId and addressId are required" };
  }
  const address = await Address.findOne({ _id: addressId, user: userId });
  if (!address) {
    return { status: "ERR", message: "The address is not found" };
  }

  if (payload.addressLine !== undefined) {
    const addressLine = sanitizeString(payload.addressLine);
    if (!addressLine) {
      return { status: "ERR", message: "The addressLine is required" };
    }
    address.addressLine = addressLine;
  }

  const fields = [
    "label",
    "recipientName",
    "phone",
    "city",
    "district",
    "ward",
    "province",
    "country",
    "postalCode",
    "note",
  ];
  fields.forEach((field) => {
    if (payload[field] !== undefined) {
      address[field] = sanitizeString(payload[field], address[field]);
    }
  });

  if (typeof payload.isDefault === "boolean") {
    address.isDefault = payload.isDefault;
  }

  await address.save();

  if (address.isDefault) {
    await ensureOnlyOneDefault(userId, address._id);
  } else {
    const hasDefault = await Address.exists({ user: userId, isDefault: true });
    if (!hasDefault) {
      await ensureOnlyOneDefault(userId, address._id);
    } else {
      await syncUserDefaultAddress(userId);
    }
  }

  const addresses = await fetchAddressList(userId);
  return {
    status: "OK",
    message: "SUCCESS",
    data: buildResponse(addresses, address),
  };
};

const deleteAddress = async (userId, addressId) => {
  if (!userId || !addressId) {
    return { status: "ERR", message: "The userId and addressId are required" };
  }
  const address = await Address.findOneAndDelete({ _id: addressId, user: userId });
  if (!address) {
    return { status: "ERR", message: "The address is not found" };
  }

  if (address.isDefault) {
    const replacement = await Address.findOne({ user: userId }).sort({ updatedAt: -1 });
    if (replacement) {
      await ensureOnlyOneDefault(userId, replacement._id);
    } else {
      await ensureOnlyOneDefault(userId, null);
    }
  } else {
    await syncUserDefaultAddress(userId);
  }

  const addresses = await fetchAddressList(userId);
  return {
    status: "OK",
    message: "Delete success",
    data: buildResponse(addresses),
  };
};

const setDefaultAddress = async (userId, addressId, isDefault = true) => {
  if (!userId || !addressId) {
    return { status: "ERR", message: "The userId and addressId are required" };
  }
  const address = await Address.findOne({ _id: addressId, user: userId });
  if (!address) {
    return { status: "ERR", message: "The address is not found" };
  }

  if (isDefault) {
    await ensureOnlyOneDefault(userId, address._id);
  } else {
    await Address.findByIdAndUpdate(address._id, { $set: { isDefault: false } });
    const hasOtherDefault = await Address.exists({ user: userId, isDefault: true });
    if (!hasOtherDefault) {
      const replacement = await Address.findOne({ user: userId }).sort({ updatedAt: -1 });
      await ensureOnlyOneDefault(userId, replacement?._id || null);
    } else {
      await syncUserDefaultAddress(userId);
    }
  }

  const addresses = await fetchAddressList(userId);
  const updated = addresses.find((item) => item._id.toString() === addressId.toString());
  return {
    status: "OK",
    message: "SUCCESS",
    data: buildResponse(addresses, updated),
  };
};

module.exports = {
  createAddress,
  getAddresses,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
};
