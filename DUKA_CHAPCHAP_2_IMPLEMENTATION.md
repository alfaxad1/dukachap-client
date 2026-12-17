# Duka Chapchap 2.0 — frontend update notes

This update is additive and based on the supplied December 7 React/Vite source archive.

## Included
- New `/start` registration experience with industry selection, dependent business type and scale questions, industry-aware package comparison, recommended package and a no-payment 21-day trial message.
- Registration submits to `POST /api/onboarding/v2/trials`; catalogue is loaded from `GET /api/onboarding/v2/catalog` rather than duplicating prices in the UI.
- Responsive green/white mobile-first layout and a success screen directing the new owner to sign in.
- Landing-page primary calls to action now lead to the free-trial onboarding.
- Session gating recognises the `TRIAL` plan while its expiry remains in the future.
- Existing dashboard, POS, inventory, customer, M-Pesa and other screens remain in place.

## Important remaining production work
The supplied project did not contain complete screens for all industries. This increment delivers the onboarding/pricing foundation, not the hotel, pharmacy, restaurant, manufacturing, agriculture, supplier-marketplace or AI modules described in the full product vision. The post-trial upgrade experience still needs to be connected to the new backend catalogue before trial customers are charged. Add a full account-creation confirmation/sign-in path, legal/privacy links, analytics events, accessible validation, and end-to-end tests before production release.
