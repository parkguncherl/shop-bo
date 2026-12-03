import * as z from 'zod';
import type { UserRequestUnLock } from '@/generated';

/**
 * NOTE: z.object() 는 스키마에 선언되지 않은 키를 결과에서 제거한다(yup 은 유지).
 * 폼에는 있으나 검증 대상이 아닌 값(id 등)이 제출 시 사라지므로 looseObject 를 사용한다.
 */

/** 계정 잠금 해제 요청 검증 스키마 */
export const accountUnLockSchema = (): z.ZodType<UserRequestUnLock, UserRequestUnLock> =>
  z.looseObject({
    loginPass: z.string({ error: '비밀번호를 입력하세요.' }).min(1, '비밀번호를 입력하세요.'),
  }) as unknown as z.ZodType<UserRequestUnLock, UserRequestUnLock>;
