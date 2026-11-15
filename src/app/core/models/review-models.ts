export interface ReviewResponse {
    data: ReviewPagination;
    meta: ReviewMeta;
}

export interface ReviewPagination {
    items: Review[];
    currentPage: number;
    totalPages: number;
    totalCount: number;
    pageSize: number;
    hasMore: boolean;
}

export interface Review {
    id: number;
    rating: number;
    createdAt: string;
    user: ReviewUser;
}

export interface ReviewUser {
    id: number;
    email: string;
    role: string;
    firstName: string;
    lastName: string;
    details: ReviewUserDetails;
}

export interface ReviewUserDetails {
    phoneNumber: string | null;
    address: string | null;
    dob: string | null;
    pictureUrl: string | null;
}

export interface ReviewMeta {
    name: string;
    description: string;
    website: string;
    location: string;
    email: string;
}

export interface PostReviewResponse {
    data: number,
    meta: ReviewMeta
}