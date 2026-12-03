import * as z from 'zod';
import type { ProductMngRequestInsertProductDet } from '@/generated';

/**
 * NOTE: z.object() 는 스키마에 선언되지 않은 키를 결과에서 제거한다(yup 은 유지).
 * 폼에는 있으나 검증 대상이 아닌 값(id 등)이 제출 시 사라지므로 looseObject 를 사용한다.
 */

/** 상품상세 등록 요청 검증 스키마 */
export const productDetInfoSchema = (): z.ZodType<ProductMngRequestInsertProductDet, ProductMngRequestInsertProductDet> =>
  z.looseObject({
    productDetSize: z.string({ error: '(상품상세)사이즈는 필수값입니다!' }).min(1, '(상품상세)사이즈는 필수값입니다!'),
    productDetColor: z.string({ error: '(상품상세)컬러는 필수값입니다!' }).min(1, '(상품상세)컬러는 필수값입니다!'),
    skuDiscountRate: z.preprocess(
      // yup 과 동일하게 '' 는 미입력이 아니라 타입 에러로 취급한다(Number('') → NaN 이 아니라 '' 그대로 넘긴다)
      (v) => (v === null || v === undefined ? undefined : typeof v === 'string' && v.trim() !== '' ? Number(v) : v),
      // yup: .typeError(숫자만).required(필수) 두 메시지를 구분한다
      z.number({
        error: (iss) => (iss.input === undefined ? '스큐 단위 할인율은 필수값입니다!' : '스큐 단위 할인율은 숫자만 입력 가능합니다.'),
      }),
    ),
    sleepYn: z.string({ error: '휴면 여부는 필수값입니다!' }).min(1, '휴면 여부는 필수값입니다!'),
    productDetCntn: z.string().nullish(),
  }) as unknown as z.ZodType<ProductMngRequestInsertProductDet, ProductMngRequestInsertProductDet>;
