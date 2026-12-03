import * as z from 'zod';
import type { LoginVerificationFields } from './LoginClient';

/**
 * NOTE: z.object() 는 스키마에 선언되지 않은 키를 결과에서 제거한다(yup 은 유지).
 * 폼에는 있으나 검증 대상이 아닌 값(id 등)이 제출 시 사라지므로 looseObject 를 사용한다.
 */

/** 로그인 인증 요청 검증 스키마 */
export const loginVerificationSchema = (params?: LoginVerificationFields): z.ZodType<LoginVerificationFields, LoginVerificationFields> =>
  z.looseObject({
    loginId: z.string({ error: '아이디를 입력하세요.' }).min(1, '아이디를 입력하세요.').min(2, '아이디를 올바르게 입력하세요.'),
    password: z.string({ error: '비밀번호를 입력하세요.' }).min(1, '비밀번호를 입력하세요.'),
    isMobileLogin: z.string({ error: '모바일 여부.' }).min(1, '모바일 여부.'),
  }) as unknown as z.ZodType<LoginVerificationFields, LoginVerificationFields>;
