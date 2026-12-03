import { create, StateCreator } from 'zustand';
import { devtools } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { AxiosPromise } from 'axios';
import { authApi } from '@/libs';
import type {
  ApiResponseListPartnerVendor,
  ApiResponseListVendorProductResponse,
  ApiResponsePageResponseVendorMngResponseVendorPagingInfo,
  ApiResponsePartnerVendor,
  ApiResponseVoid,
  PartnerVendorRequestCreate,
  VendorMngResponseVendorPagingInfo,
} from '@/generated';

/**
 * 협력업체(TB_PARTNER_VENDOR) 스토어.
 *
 * 백엔드 PartnerVendorMngController / VendorProductController 와 1:1 로 대응한다.
 *   GET    /partnerVendorMng/list      목록 조회(페이징)
 *   GET    /partnerVendorMng/dropdown  콤보(드롭다운) 목록 조회
 *   GET    /partnerVendorMng/{id}      단건 조회
 *   POST   /partnerVendorMng/create    등록
 *   PUT    /partnerVendorMng/update    수정
 *   DELETE /partnerVendorMng/{id}      삭제
 *   GET    /vendorProductMng/list      협력업체(vendorId)별 상품 목록 조회
 *
 * partnerId / creUser / updUser 는 서버가 JWT 에서 채우므로 클라이언트가 보내지 않는다.
 * TB_PRODUCT.VENDOR_ID 는 이 테이블의 id(PK) 를 저장한다.
 */

/**
 * 수정 가능한 업체 정보 필드.
 * 생성 타입에서 Pick 하므로, 백엔드 스펙에서 필드가 사라지면 컴파일 에러로 드러난다.
 */
type PartnerVendorEditable = Pick<
  PartnerVendorRequestCreate,
  'vendorNm' | 'location' | 'phoneNo' | 'phoneNo2' | 'kakaoId' | 'kakaoStoryId' | 'instaId' | 'etcInfo'
>;

/** 값을 비우기 위해 null 을 보낼 수 있다. */
type PartnerVendorEditableNullable = {
  [K in keyof PartnerVendorEditable]?: PartnerVendorEditable[K] | null;
};

/** 협력업체 검색 필터. 백엔드 PartnerVendorRequest.PagingFilter 의 vendorNm / phoneNo 에 대응한다. */
export type PartnerVendorFilter = {
  vendorNm: string;
  phoneNo: string;
};

/** 등록 요청. 명칭만 필수이며 나머지는 비워서 보낼 수 있다. */
export type PartnerVendorCreateRequest = PartnerVendorEditableNullable & { vendorNm: string };

/**
 * 수정 요청. 인라인(그리드 셀 단위) 수정을 지원하기 위해 id 와 변경된 필드만 전송한다.
 * 서버는 updatePartnerVendorExistOnly 로 null 이 아닌 필드만 반영한다.
 */
export type PartnerVendorUpdateRequest = PartnerVendorEditableNullable & { id: number };

/** UI 상태 */
interface PartnerVendorUiState {
  filters: PartnerVendorFilter;
  setFilters: (name: keyof PartnerVendorFilter, value: string) => void;
  resetFilters: () => void;

  selectedVendor: VendorMngResponseVendorPagingInfo | null;
  setSelectedVendor: (vendor: VendorMngResponseVendorPagingInfo | null) => void;

  addOpen: boolean;
  delOpen: boolean;
  setAddOpen: (open: boolean) => void;
  setDelOpen: (open: boolean) => void;
}

/** API 상태 */
interface PartnerVendorApiState {
  /** 목록 조회(페이징) */
  fetchVendors: (filters: PartnerVendorFilter) => AxiosPromise<ApiResponsePageResponseVendorMngResponseVendorPagingInfo>;
  /** 콤보(드롭다운) 목록 조회 */
  fetchVendorDropdown: () => AxiosPromise<ApiResponseListPartnerVendor>;
  /** 단건 조회 */
  fetchVendor: (id: number) => AxiosPromise<ApiResponsePartnerVendor>;
  /** 선택된 협력업체의 상품 목록 조회 */
  fetchVendorProducts: (vendorId: number) => AxiosPromise<ApiResponseListVendorProductResponse>;
  createVendor: (request: PartnerVendorCreateRequest) => AxiosPromise<ApiResponseVoid>;
  updateVendor: (request: PartnerVendorUpdateRequest) => AxiosPromise<ApiResponseVoid>;
  deleteVendor: (id: number) => AxiosPromise<ApiResponseVoid>;
}

const DEFAULT_FILTERS: PartnerVendorFilter = { vendorNm: '', phoneNo: '' };

/** 목록은 전 건을 받아 클라이언트에서 정렬/합계 처리한다. */
const LIST_PAGE = { curPage: 1, pageRowCount: 1000 };

const initialStateCreator: StateCreator<PartnerVendorUiState & PartnerVendorApiState, any> = (set) => ({
  filters: { ...DEFAULT_FILTERS },
  setFilters: (name, value) => {
    set((state) => ({ filters: { ...state.filters, [name]: value } }));
  },
  resetFilters: () => {
    set(() => ({ filters: { ...DEFAULT_FILTERS } }));
  },

  selectedVendor: null,
  setSelectedVendor: (vendor) => {
    set(() => ({ selectedVendor: vendor }));
  },

  addOpen: false,
  delOpen: false,
  setAddOpen: (open) => {
    set(() => ({ addOpen: open }));
  },
  setDelOpen: (open) => {
    set(() => ({ delOpen: open }));
  },

  fetchVendors: (filters) =>
    authApi.get('/partnerVendorMng/list', {
      params: {
        ...LIST_PAGE,
        // PagingFilter 는 @ParameterObject 로 평평하게 바인딩되고, 컨트롤러가
        // pageRequest.setFilter(filter) 로 덮어쓴다. 따라서 'filter.' 접두사를 붙여
        // 보내면 서버에서 그대로 버려진다. 반드시 평평하게 보낼 것.
        vendorNm: filters.vendorNm || undefined,
        phoneNo: filters.phoneNo || undefined,
      },
    }),
  fetchVendorDropdown: () => authApi.get('/partnerVendorMng/dropdown'),
  fetchVendor: (id) => authApi.get(`/partnerVendorMng/${id}`),
  fetchVendorProducts: (vendorId) => authApi.get('/vendorProductMng/list', { params: { vendorId } }),
  createVendor: (request) => authApi.post('/partnerVendorMng/create', request),
  updateVendor: (request) => authApi.put('/partnerVendorMng/update', request),
  deleteVendor: (id) => authApi.delete(`/partnerVendorMng/${id}`),
});

export const usePartnerVendorStore = create<PartnerVendorUiState & PartnerVendorApiState>()(devtools(immer(initialStateCreator)));
