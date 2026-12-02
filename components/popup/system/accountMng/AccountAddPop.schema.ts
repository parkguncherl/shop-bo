import * as z from 'zod';
import type { UserRequestCreate } from '@/generated';
import { UserRequestCreateUseYn } from '@/generated';

/** 계정 등록 요청 검증 스키마 */
export const accountAddSchema = (): z.ZodType<UserRequestCreate, UserRequestCreate> =>
  z.object({
    loginId: z
      .string({ error: 'ID(e-mail 또는 ID)을 입력하세요.' })
      .min(1, 'ID(e-mail 또는 ID)을 입력하세요.')
      .max(100, '100자 이내로 입력하세요.'),
    userNm: z.string({ error: '이름을 입력하세요.' }).min(1, '이름을 입력하세요.').max(30, '30자 이내로 입력하세요.'),
    phoneNo: z
      .string({ error: '휴대전화 번호를 입력하세요.' })
      .min(1, '휴대전화 번호를 입력하세요.')
      .min(10, '10~11자리로 - 없이 입력하세요.')
      .max(11, '10~11자리로 - 없이 입력하세요.')
      .regex(/^[0-9*]+$/, '휴대전화 번호 양식에 맞게 입력하세요.'),
    authCd: z.string({ error: '권한을 선택하세요.' }).min(1, '권한을 선택하세요.'),
    useYn: z.enum(Object.values(UserRequestCreateUseYn) as [string, ...string[]], { error: '상태를 선택하세요.' }),
    belongNm: z.string().max(30, '30자 이내로 입력하세요.').optional(),
    deptNm: z.string().max(30, '30자 이내로 입력하세요.').optional(),
    positionNm: z.string().max(30, '30자 이내로 입력하세요.').optional(),
  }) as unknown as z.ZodType<UserRequestCreate, UserRequestCreate>;
