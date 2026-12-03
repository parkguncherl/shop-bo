import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { AxiosPromise } from 'axios';
import { authApi } from '@/libs';
import { StateCreator } from 'zustand';
import {
  ApiResponse,
  ApiResponseListCodeDropDown,
  ApiResponseListUserCodeDropDown,
  ApiResponseListUserCodeResponseLowerSelect,
  PageObject,
  UserCodeDropDown,
  UserCodeRequestCreate,
  UserCodeRequestDelete,
  UserCodeRequestSoftDelete,
  UserCodeResponseLowerSelect,
  UserCodeResponsePaging,
} from '@/generated';

type ModalType = 'PARTNER_CODE_P0001_OPEN' | 'PARTNER_CODE_P0006_OPEN' | 'PARTNER_CODE_OPEN';

interface ModalState {
  type: ModalType;
  active: boolean;
  stored_temporary?: Partial<UserCodeResponsePaging>;
}

interface PartnerCodeState {
  modals: ModalState;
  openModal: (type: ModalType, stored_temp?: Partial<UserCodeResponsePaging>) => void;
  closeModal: (type: ModalType) => void;
  paging: PageObject;
  setPaging: (pagingInfo: PageObject | undefined) => void;
  selectedPartnerCode: UserCodeResponseLowerSelect[] | undefined;
  setSelectedPartnerCode: (code: UserCodeResponseLowerSelect[]) => void;
  updatePartnerCodeItem: (id: number, updateData: UserCodeResponseLowerSelect) => void;
  partnerCodeDropDown: UserCodeDropDown | undefined;
}

interface PartnerCodeApiState {
  selectDropdownByPartnerCodeUpper: () => AxiosPromise<ApiResponseListCodeDropDown>;
  savePartnerCode: (codeRequest: UserCodeRequestCreate) => AxiosPromise<ApiResponse>;
  deletePartnerCode: (codeRequest: UserCodeRequestDelete) => AxiosPromise<ApiResponse>;
  updatePartnerCodeToDeletedStatus: (codeRequests: UserCodeRequestSoftDelete) => AxiosPromise<ApiResponse>;
  selectLowerPartnerCodeByCodeUpper: (codeUpper: string, searchKeyWord: string) => AxiosPromise<ApiResponseListUserCodeResponseLowerSelect>;
  selectPartnerCodeDropdown: (codeUpper: string) => AxiosPromise<ApiResponseListUserCodeDropDown>; // 코드 콤보용
}

const initialStateCreator: StateCreator<PartnerCodeState & PartnerCodeApiState, any> = (set, get, api) => {
  return {
    modals: { type: 'PARTNER_CODE_P0001_OPEN', active: false, stored_temporary: undefined },
    openModal: (type: any, stored_temp: any) => {
      set((state) => ({
        modals: {
          type,
          active: true,
          stored_temporary: stored_temp,
        },
      }));
    },
    closeModal: (type) => {
      set((state) => ({
        modals: {
          type,
          active: false,
          stored_temporary: undefined,
        },
      }));
    },
    paging: {
      curPage: 1,
      pageRowCount: 20,
    },
    setPaging: (pageObject) => {
      set((state) => ({
        paging: {
          ...state.paging,
          ...pageObject,
        },
      }));
    },
    selectedPartnerCode: undefined,
    setSelectedPartnerCode: (code) => {
      set((state) => ({
        selectedPartnerCode: code,
      }));
    },
    partnerCodeDropDown: undefined,
    updatePartnerCodeItem: (id, updateData) => {
      set((state) => ({
        selectedPartnerCode: state.selectedPartnerCode?.map((item) => (item.id === id ? { ...item, ...updateData } : item)),
      }));
    },
    selectDropdownByPartnerCodeUpper: () => {
      return authApi.get('/userCode/dropdown', {
        params: {
          ...get().partnerCodeDropDown,
        },
      });
    },
    savePartnerCode: (codeRequest) => {
      return authApi.post('/userCode', codeRequest);
    },
    deletePartnerCode: (codeRequest) => {
      return authApi.delete('/userCode', {
        data: codeRequest,
      });
    },
    updatePartnerCodeToDeletedStatus: (codeRequests: UserCodeRequestSoftDelete) => {
      return authApi.put('/userCode/update-status', codeRequests);
    },
    selectLowerPartnerCodeByCodeUpper: (codeUpper: string, searchKeyWord: string) => {
      return authApi.get('/userCode/lowerCodeList', {
        params: {
          codeUpper: codeUpper,
          searchKeyword: searchKeyWord,
        },
      });
    },
    selectPartnerCodeDropdown: (codeUpper: string, searchKeyWord?: string) => {
      return authApi.get('/userCode/dropdown', {
        params: { codeUpper: codeUpper, searchKeyWord: searchKeyWord },
      });
    },
  };
};

export const usePartnerCodeStore = create<PartnerCodeState & PartnerCodeApiState>()(devtools(immer(initialStateCreator)));
