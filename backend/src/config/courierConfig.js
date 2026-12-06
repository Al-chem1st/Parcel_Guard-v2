// Courier API configurations
export const courierConfig = {
  pathao: {
    baseURL: process.env.PATHAO_BASE_URL,
    authEndpoint: '/oauth/token',
    ordersEndpoint: '/aladdin/api/v1/orders',
    clientId: process.env.PATHAO_CLIENT_ID,
    clientSecret: process.env.PATHAO_CLIENT_SECRET,
    username: process.env.PATHAO_USERNAME,
    password: process.env.PATHAO_PASSWORD
  },
  steadfast: {
    baseURL: process.env.STEADFAST_BASE_URL,
    ordersEndpoint: '/api/orders',
    apiKey: process.env.STEADFAST_API_KEY,
    secret: process.env.STEADFAST_SECRET
  },
  redx: {
    baseURL: process.env.REDX_BASE_URL,
    ordersEndpoint: '/api/v1/orders',
    apiKey: process.env.REDX_API_KEY,
    secret: process.env.REDX_SECRET
  }
};

export const STATUS_MAP = {
  // Map courier statuses to our standard statuses
  pathao: {
    'pending': 'pending',
    'processing': 'pending',
    'picked_up': 'on_the_way',
    'in_transit': 'on_the_way',
    'out_for_delivery': 'on_the_way',
    'delivered': 'delivered',
    'returned': 'returned',
    'cancelled': 'cancelled'
  },
  steadfast: {
    'Pending': 'pending',
    'Processing': 'pending',
    'Picked Up': 'on_the_way',
    'In Transit': 'on_the_way',
    'Out for Delivery': 'on_the_way',
    'Delivered': 'delivered',
    'Returned': 'returned',
    'Cancelled': 'cancelled'
  },
  redx: {
    'Pending': 'pending',
    'Processing': 'pending',
    'Picked': 'on_the_way',
    'In Transit': 'on_the_way',
    'Out for Delivery': 'on_the_way',
    'Delivered': 'delivered',
    'Returned': 'returned',
    'Cancelled': 'cancelled'
  }
};

export const COD_STATUS_MAP = {
  pathao: {
    'paid': 'paid',
    'unpaid': 'unpaid',
    'partial': 'partial'
  },
  steadfast: {
    'Paid': 'paid',
    'Unpaid': 'unpaid',
    'Partial': 'partial'
  },
  redx: {
    'Paid': 'paid',
    'Unpaid': 'unpaid',
    'Partial': 'partial'
  }
};