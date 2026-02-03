
export interface MenuItem {
  id: string;
  name: string;
  price: number;
  category: string;
  imageUrl: string;
}

export interface BillItem {
  id: string;
  name: string;
  qty: number;
  price: number;
  amount: number;
}

export enum Category {
  BALL = 'BALL',
  STICK = 'STICK',
  CUP = 'CUP',
  TUB = 'FAMILY TUB',
  CONE = 'CONES',
  TOPPING = 'ADD-ONS'
}
