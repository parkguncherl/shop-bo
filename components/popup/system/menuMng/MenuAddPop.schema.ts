import * as z from 'zod';
import type { MenuRequestCreate } from '@/generated';

/**
 * NOTE: z.object() 는 스키마에 선언되지 않은 키를 결과에서 제거한다(yup 은 유지).
 * 폼에는 있으나 검증 대상이 아닌 값(id 등)이 제출 시 사라지므로 looseObject 를 사용한다.
 */

export interface MenuSchemaParams {
  menuCd?: string;
  upMenuCd?: string;
  menuUriTitle?: string;
}

/** 메뉴 등록 요청 검증 스키마 */
export const menuAddSchema = (params: MenuSchemaParams): z.ZodType<MenuRequestCreate, MenuRequestCreate> => {
  const isTop = params.upMenuCd === 'TOP';
  const codeTypeMsg = isTop ? '코드는 2자리의 대문자로 입력하세요.' : '코드는 2~4자리의 대문자와 숫자로 입력하세요.';
  const codeLenMsg = isTop ? '코드는 2자리의 대문자로 입력하세요.' : '코드는 2~4자리로 입력하세요.';
  const uriRequiredMsg = isTop || params.menuCd === params.upMenuCd ? 'ICO를 입력하세요.' : 'URI를 입력하세요.';

  return z.looseObject({
    menuCd: z
      .string({ error: '코드를 입력하세요.' })
      .min(1, '코드를 입력하세요.')
      .refine((v) => /^[A-Z0-9]*$/.test(v), codeTypeMsg)
      .refine((v) => v.length >= 2, codeLenMsg)
      .refine((v) => v.length <= (isTop ? 2 : 4), codeLenMsg)
      .refine((v) => v === v.toUpperCase(), '영문은 대문자만 입력 가능합니다.'),
    menuNm: z.string({ error: '이름을 입력하세요.' }).min(1, '이름을 입력하세요.').min(2, '2~30자리로 입력하세요.').max(30, '2~30자리로 입력하세요.'),
    menuUri: z.string({ error: uriRequiredMsg }).min(1, uriRequiredMsg).max(100, '100자 이내로 입력하세요.'),
  }) as unknown as z.ZodType<MenuRequestCreate, MenuRequestCreate>;
};
