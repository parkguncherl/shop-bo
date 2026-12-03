import * as z from 'zod';
import type { ProductContentsFields } from './ProductContents';

/**
 * NOTE: z.object() 는 스키마에 선언되지 않은 키를 결과에서 제거한다(yup 은 유지).
 * 폼에는 있으나 검증 대상이 아닌 값(id 등)이 제출 시 사라지므로 looseObject 를 사용한다.
 */

/** 상품 콘텐츠 검증 스키마 */
export const productContentsSchema = (): z.ZodType<ProductContentsFields, ProductContentsFields> =>
  z.looseObject({
    title: z.string({ error: '제목은 반드시 입력하셔야 합니다.' }).min(1, '제목은 반드시 입력하셔야 합니다.'),
    content: z
      .array(
        z.looseObject({
          id: z.number(),
          partialContent: z.string().nullish(),
          // 값이 비어 있으면 미입력으로 보고, 채워져 있으면 리소스 URL 을 필수로 본다.
          fileInfo: z.any().superRefine((value, ctx) => {
            if (!value || Object.keys(value).length === 0) return;
            if (!value.fileSrcUrl) {
              ctx.addIssue({ code: 'custom', message: '파일 리소스를 찾을 수 없습니다.', path: ['fileSrcUrl'] });
            }
          }),
        }),
      )
      .refine((items) => {
        if (!items) return true;
        const fileTitles = items
          .map((item) => ((item.fileInfo as { fileTitle?: string })?.fileTitle ? (item.fileInfo as { fileTitle: string }).fileTitle : null))
          .filter((item) => item != null);
        return fileTitles.length === new Set(fileTitles).size;
      }, '파일(이미지) 제목은 중복될 수 없습니다.'),
  }) as unknown as z.ZodType<ProductContentsFields, ProductContentsFields>;
