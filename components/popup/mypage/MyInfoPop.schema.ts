import * as z from 'zod';
import type { MyInfoFields } from './MyInfoPop';

/** 내 정보 수정 검증 스키마 */
export const myInfoSchema = z.object({
  userNm: z.string({ error: '이름은 필수입니다.' }).min(1, '이름은 필수입니다.'),
  phoneNo: z.string().optional(),
  belongNm: z.string({ error: '소속은 필수입니다.' }).min(1, '소속은 필수입니다.'),
  deptNm: z.string().optional(),
  positionNm: z.string().optional(),
  tema: z.string().optional(),
}) as unknown as z.ZodType<MyInfoFields, MyInfoFields>;
