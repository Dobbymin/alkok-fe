export type GaEventParamsMap = {
  login: {
    method: "email";
  };
  sign_up: {
    method: "email";
  };
  search: {
    search_term: string;
    source: "quick_search" | "search_page";
  };
  vault_save: {
    content_type: string;
    content_id?: string;
    action: "save" | "remove";
  };
  content_helpful: {
    content_type: string;
    content_id?: string;
    action: "like" | "unlike";
  };
  prompt_generate: {
    skill_slug: string;
  };
  tool_compare_toggle: {
    tool_slug: string;
    action: "add" | "remove";
  };
};

export type GaEventName = keyof GaEventParamsMap;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}
