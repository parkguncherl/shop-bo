import * as z from 'zod';
import type { ProductInfoCreateFields } from './ProductInfoAddPop';

/**
 * NOTE: z.object() 는 스키마에 선언되지 않은 키를 결과에서 제거한다(yup 은 유지).
 * 폼에는 있으나 검증 대상이 아닌 값(id 등)이 제출 시 사라지므로 looseObject 를 사용한다.
 */

/**
 * 상품 등록 요청 검증 스키마
 * fabricOptional=true 이면 옷감정보(두께/신축성/비침/안감/세탁/세탁방법)를 옵셔널로 처리한다
 * (대분류 code_desc='etc' 인 경우).
 */
export const productInfoAddSchema = (fabricOptional = false): z.ZodType<ProductInfoCreateFields, ProductInfoCreateFields> =>
  z.looseObject({
    product: z
      .looseObject({
        prodNm: z.string({ error: '상품명은 필수값입니다!' }).min(1, '상품명은 필수값입니다!'),
        composition: z.string({ error: '혼용율은 필수값입니다!' }).min(1, '혼용율은 필수값입니다!'),
        vendorId: z.preprocess(
          (v) => (v === '' || v === null || v === undefined ? undefined : typeof v === 'string' ? Number(v.replace(/,/g, '')) : v),
          z.number({ error: '협력업체는 필수값입니다!' }),
        ),
        makeYmd: z.string({ error: '등록일자는  필수값입니다!' }).min(1, '등록일자는  필수값입니다!'),
        orgAmt: z.preprocess(
          (v) => (v === '' || v === null || v === undefined ? undefined : typeof v === 'string' ? Number(v.replace(/,/g, '')) : v),
          z.number({ error: '원가는 숫자만 입력 가능합니다.' }).optional(),
        ),
        sellAmt: z.preprocess(
          (v) => (v === '' || v === null || v === undefined ? undefined : typeof v === 'string' ? Number(v.replace(/,/g, '')) : v),
          z.number({ error: '판매가는 숫자만 입력 가능합니다.' }).optional(),
        ),
        discountRate: z.preprocess(
          (v) => (v === '' || v === null || v === undefined ? undefined : typeof v === 'string' ? Number(v.replace(/,/g, '')) : v),
          z.number({ error: '할인율은 숫자만 입력 가능합니다.' }).optional(),
        ),
        weather: z.array(z.string(), { error: '계절 유형은 필수값입니다!' }).min(1, '최소 하나의 계절 유형을 선택하십시요.'),
        thickTp: fabricOptional ? z.string().nullish() : z.string({ error: '두께는 필수값입니다!' }).min(1, '두께는 필수값입니다!'),
        spanTp: fabricOptional ? z.string().nullish() : z.string({ error: '신축성은 필수값입니다!' }).min(1, '신축성은 필수값입니다!'),
        showTp: fabricOptional ? z.string().nullish() : z.string({ error: '비침은 필수값입니다!' }).min(1, '비침은 필수값입니다!'),
        transTp: fabricOptional ? z.string().nullish() : z.string({ error: '안감은 필수값입니다!' }).min(1, '안감은 필수값입니다!'),
        laundryTp: fabricOptional ? z.string().nullish() : z.string({ error: '세탁은 필수값입니다!' }).min(1, '세탁은 필수값입니다!'),
        // 서버는 미입력 컬럼을 null 로 반환하고 폼이 그 값을 그대로 setValue 하므로
        // optional() 이 아니라 nullish() 여야 한다. optional() 은 undefined 만 허용한다.
        // laundryTp 가 '9' 인 경우에만 필수 (yup when() 대체)
        laundryDesc: z.string().nullish(),
        detInfo: z.string().nullish(),
        showYn: z.string().nullish(),
      })
      .superRefine((d, ctx) => {
        if (!fabricOptional && d.laundryTp === '9' && !d.laundryDesc) {
          ctx.addIssue({ code: 'custom', message: '세탁 기타 설명은 필수값입니다!', path: ['laundryDesc'] });
        }
      }),

    categoryIds: z.array(z.number()).nullish(),

    productDet: z.looseObject({
      // 사이즈는 멀티선택(배열) 또는 단일 값 → 최소 1개 필수
      productDetSize: z.any().refine((v) => (Array.isArray(v) ? v.length > 0 : !!v), '(상품상세)사이즈는 필수값입니다!'),
      productDetColor: z.string({ error: '(상품상세)컬러는 필수값입니다!' }).min(1, '(상품상세)컬러는 필수값입니다!'),
      skuDiscountRate: z.preprocess(
        // yup 과 동일하게 '' 는 미입력이 아니라 타입 에러로 취급한다
        (v) => (v === null || v === undefined ? undefined : typeof v === 'string' && v.trim() !== '' ? Number(v.replace(/,/g, '')) : v),
        // yup: .typeError(숫자만).required(필수) 두 메시지를 구분한다
        z.number({
          error: (iss) => (iss.input === undefined ? '스큐 단위 할인율은 필수값입니다!' : '스큐 단위 할인율은 숫자만 입력 가능합니다.'),
        }),
      ),
      sleepYn: z.string({ error: '휴면 여부는 필수값입니다!' }).min(1, '휴면 여부는 필수값입니다!'),
    }),
  }) as unknown as z.ZodType<ProductInfoCreateFields, ProductInfoCreateFields>;
