import * as z from 'zod';
import type { MyInfoFields } from './MyInfoPop';

/**
 * NOTE: z.object() 는 스키마에 선언되지 않은 키를 결과에서 제거한다(yup 은 유지).
 * 폼에는 있으나 검증 대상이 아닌 값(id 등)이 제출 시 사라지므로 looseObject 를 사용한다.
 */

/** 내 정보 수정 검증 스키마 */
export const myInfoSchema = z.looseObject({
  userNm: z.string({ error: '이름은 필수입니다.' }).min(1, '이름은 필수입니다.'),
  phoneNo: z.string().nullish(),
  belongNm: z.string({ error: '소속은 필수입니다.' }).min(1, '소속은 필수입니다.'),
  deptNm: z.string().nullish(),
  positionNm: z.string().nullish(),
  tema: z.string().nullish(),
}) as unknown as z.ZodType<MyInfoFields, MyInfoFields>;
