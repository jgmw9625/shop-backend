// 處理業務邏輯：前台會員自己的資料
import bcrypt from "bcryptjs";
import * as memberRepository from "../repositories/member";
import { BadRequestError, NotFoundError } from "../errors/http-error";

// 前台只能看到這幾個欄位（不含 id、status、adminNote、passwordHash）
export const toProfile = (member: {
  uuid: string;
  email: string;
  name: string;
  phone: string;
  createdAt: Date;
}) => ({
  uuid: member.uuid,
  email: member.email,
  name: member.name,
  phone: member.phone,
  createdAt: member.createdAt,
});

export const getMe = async (memberId: number) => {
  const member = await memberRepository.findById(memberId);
  if (!member) throw new NotFoundError("找不到會員");

  return { item: toProfile(member) };
};

export const updateMe = async (
  memberId: number,
  data: { name?: string; phone?: string },
) => {
  await memberRepository.update(memberId, data);

  // 會員不存在時，getMe 會丟 404
  return getMe(memberId);
};

export const changePassword = async (
  memberId: number,
  oldPassword: string,
  newPassword: string,
) => {
  const member = await memberRepository.findById(memberId);
  if (!member) throw new NotFoundError("找不到會員");

  const matched = await bcrypt.compare(oldPassword, member.passwordHash);
  if (!matched) throw new BadRequestError("舊密碼錯誤");

  const passwordHash = await bcrypt.hash(newPassword, 10);
  await memberRepository.update(memberId, { passwordHash });
};
