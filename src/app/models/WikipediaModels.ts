export interface WikipediaSummaryResponse {
    title: string;
    description?: string;
    extract: string;
    thumbnail?: {
        source: string;
        width: number;
        height: number;
    };
    content_urls: {
        desktop: { page: string };
        mobile: { page: string };
    };
}

export interface WikipediaExtractResponse {
    query: {
        pages: {
            pageid?: number;
            title: string;
            extract?: string;
            missing?: boolean;
        }[];
    };
}