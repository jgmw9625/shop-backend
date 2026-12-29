// 處理業務邏輯：會員收件地址（所有操作都限定在本人範圍內）
import * as addressRepository from "../repositories/member-address";
import { ConflictError, NotFoundError } from "../errors/http-error";

const MAX_ADDRESSES = 10;

type AddressData = {
  recipient: string;
  phone: string;
  postalCode: string;
  city: string;
  addressLine: string;
};

// 別人的地址和不存在的地址一律回 404，不讓人猜出有哪些 id
const assertAddressExists = async (memberId: number, id: number) => {
  const address = await addressRepository.findOne(memberId, id);
  if (!address) throw new NotFoundError("找不到地址");
};

export const listAddresses = async (memberId: number) => {
  const items = await addressRepository.findAll(memberId);

  return { items };
};

export const createAddress = async (
  memberId: number,
  data: AddressData,
  isDefault: boolean,
) => {
  const total = await addressRepository.count(memberId);
  if (total >= MAX_ADDRESSES) {
    throw new ConflictError(`地址最多 ${MAX_ADDRESSES} 筆，請先刪除不用的地址`);
  }

  // 第一筆地址自動成為預設
  const makeDefault = isDefault || total === 0;
  if (makeDefault) await addressRepository.unsetDefault(memberId);

  const item = await addressRepository.create(memberId, data, makeDefault);

  return { item };
};

export const updateAddress = async (
  memberId: number,
  id: number,
  data: AddressData,
) => {
  const result = await addressRepository.update(memberId, id, data);
  if (result.count === 0) await assertAddressExists(memberId, id);
};

export const deleteAddress = async (memberId: number, id: number) => {
  const result = await addressRepository.remove(memberId, id);
  if (result.count === 0) throw new NotFoundError("找不到地址");
};

export const setDefaultAddress = async (memberId: number, id: number) => {
  await assertAddressExists(memberId, id);

  await addressRepository.unsetDefault(memberId);
  await addressRepository.setDefault(memberId, id);
};
