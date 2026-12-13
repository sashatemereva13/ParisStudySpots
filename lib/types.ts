export type SpotType = "library" | "cafe" | "coworking" | "other";

export type Area = {
  id: number;
  slug: string;
  name: string;
};

export type Spot = {
  id: number;
  slug: string;
  name: string;
  areaId: number;
  type: SpotType;
  address: string;
  openingHours: string;
  coffeePrice: number | null;
  /** Uploaded photo, versioned so browsers refetch after a replacement. */
  photoUrl: string | null;
};

/** The fields a person can type in when creating or editing a spot. */
export type SpotInput = Omit<Spot, "id" | "slug" | "photoUrl">;

export type Review = {
  id: number;
  spotId: number;
  nickname: string;
  wifi: number;
  outlets: number;
  noise: number;
  comfort: number;
  comment: string;
  editToken: string;
  createdAt: string;
  updatedAt: string;
};

export type PublicReview = Omit<Review, "editToken">;

export type CheckIn = {
  id: number;
  spotId: number;
  crowd: "quiet" | "busy" | "full";
  createdAt: string;
};
