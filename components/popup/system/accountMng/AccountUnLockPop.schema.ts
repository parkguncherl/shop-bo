import * as z from 'zod';
import type { UserRequestUnLock } from '@/generated';

/** 계정 잠금 해제 요청 검증 스키마 */
export const accountUnLockSchema = (): z.ZodType<UserRequestUnLock, UserRequestUnLock> =>
  z.object({
    loginPass: z.string({ error: '비밀번호를 입력하세요.' }).min(1, '비밀번호를 입력하세요.'),
  }) as unknown as z.ZodType<UserRequestUnLock, UserRequestUnLock>;
