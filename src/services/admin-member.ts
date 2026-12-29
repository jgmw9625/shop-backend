// 處理業務邏輯：後台會員管理
import * as memberRepository from "../repositories/member";
import type { MemberStatus } from "../generated/prisma/client";
import { ConflictError, NotFoundError } from "../errors/http-error";

type ListMembersQuery = {
  page: number;
  pageSize: number;
  uuid?: string;
  email?: string;
  name?: string;
  phone?: string;
  status?: MemberStatus;
  createdFrom?: Date;
  createdTo?: Date;
};
export const listMembers = ({ page, pageSize, ...filter }: ListMembersQuery) =>
  memberRepository.findList({
    skip: (page - 1) * pageSize,
    take: pageSize,
    ...filter,
  });

const assertMemberExists = async (uuid: string) => {
  if (!(await memberRepository.exists(uuid))) {
    throw new NotFoundError("找不到會員");
  }
};

export const getMember = async (uuid: string) => {
  const item = await memberRepository.findDetail(uuid);
  if (!item) throw new NotFoundError("找不到會員");

  return { item };
};

export const updateAdminNote = async (uuid: string, adminNote: string | null) => {
  const result = await memberRepository.updateAdminNote(uuid, adminNote);
  if (result.count === 0) await assertMemberExists(uuid);
};

export const updateMemberStatus = async (uuid: string, status: MemberStatus) => {
  const result = await memberRepository.updateStatus(uuid, status);
  if (result.count === 0) {
    await assertMemberExists(uuid);
    throw new ConflictError("會員狀態已被變更");
  }
};
