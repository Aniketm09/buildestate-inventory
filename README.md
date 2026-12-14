# 🏢 BuildEstate
### Real Estate Project & Unit Inventory Management System

BuildEstate is a full-stack real estate inventory management platform that allows builders to manage projects, towers, and units while enabling buyers to explore properties and hold available units.

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-black?logo=next.js" />
  <img src="https://img.shields.io/badge/TypeScript-blue?logo=typescript&logoColor=white" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?logo=tailwind-css&logoColor=white" />
  <img src="https://img.shields.io/badge/Supabase-3ECF8E?logo=supabase&logoColor=white" />
  <img src="https://img.shields.io/badge/Deployment-Vercel-black?logo=vercel" />
</p>

---

## 🔗 Project Links

| Resource | Link |

🌐 Live Application :- https://buildestate-inventory.vercel.app/
💻 GitHub Repository:- BuildEstate Repository:-(https://github.com/Aniketm09/buildestate-inventory) 
👨‍💻 GitHub Profile:- Aniketm09:- (https://github.com/Aniketm09) 
💼 LinkedIn:-Aniket Mali (https://www.linkedin.com/in/aniket-mali09/) 
🚀 Vercel Dashboard:- Manage Deployment (https://vercel.com/dashboard) 
🗄️ Supabase Dashboard:- Manage Database (https://supabase.com/dashboard) 

---

## ✨ Key Features

**Builder**
- Create and manage real estate projects.
- Add towers and generate floor-wise units.
- Update unit configuration, price, area, and facing.
- Manage available, on-hold, and booked units.
- View project and tower inventory statistics.

**Buyer**
- Browse projects and view property details.
- Explore tower-wise and floor-wise inventory.
- View unit configuration and pricing.
- Hold available units.
- View and release personal active holds.

## 🔐 Business Rules

- One active hold per unit.
- Maximum two active holds per buyer.
- Buyers can release only their own holds.
- Buyers cannot edit prices or mark units as booked.
- Only builders can manage booking status.
- Database-level validation prevents conflicting hold requests.

## 🎨 Inventory Status

| Status | Indicator |
|---|---|
| Available | 🟢 Green |
| On Hold | 🟡 Yellow |
| Booked | 🔴 Red |

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| Next.js 16, React | Frontend |
| TypeScript | Type safety |
| Tailwind CSS | UI styling |
| Supabase Auth | Authentication |
| PostgreSQL | Database |
| Supabase RLS | Access control |
| Lucide React | Icons |
| Vercel | Deployment |
| Git & GitHub | Version control |

---

## 📂 Project Structure

```text
buildestate-inventory/
├── app/
│   ├── auth/
│   ├── buyer/
│   │   ├── dashboard/
│   │   └── holds/
│   ├── builder/
│   │   ├── dashboard/
│   │   └── projects/
│   ├── projects/
│   │   └── [id]/
│   │       ├── page.tsx
│   │       ├── InventoryExplorer.tsx
│   │       └── actions.ts
│   ├── login/
│   ├── register/
│   ├── layout.tsx
│   └── page.tsx
├── lib/
│   └── supabase/
├── public/
├── package.json
└── README.md
```

---

## 🗄️ Database Design

| Table | Purpose |
|---|---|
| `profiles` | User details and roles |
| `projects` | Project information |
| `towers` | Project tower details |
| `units` | Unit information and availability |
| `unit_status_history` | Inventory status history |

**Relationships:** Profiles → Projects → Towers → Units → Unit Status History.

## 🔒 Double-Hold Prevention

The PostgreSQL `hold_unit` function handles unit-hold requests.

1. Verifies the authenticated buyer.
2. Locks the selected unit during the transaction.
3. Checks unit availability.
4. Enforces the maximum two active holds rule.
5. Updates the unit status and records the buyer.
6. Saves the status change in history.

The `release_unit` function verifies hold ownership before releasing a unit.

---

## ⚙️ Installation & Setup

**Prerequisites:** Node.js, npm, Git, and a Supabase account.

**1. Clone the repository**

```bash
git clone https://github.com/Aniketm09/buildestate-inventory.git
cd buildestate-inventory
```

**2. Install dependencies**

```bash
npm install
```

**3. Configure `.env.local`**

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

**4. Start the application**

```bash
npm run dev
```

Open `http://localhost:3000`.

**5. Production build**

```bash
npm run build
```

Configure your Supabase tables, authentication, RLS policies, and required database functions before running the application.

---

## 📊 Sample Inventory

| Item | Quantity |
|---|---:|
| Projects | 1 |
| Towers | 2 |
| Floors per tower | 10 |
| Units per floor | 4 |
| **Total Units** | **80** |

Sample inventory should include Available, On Hold, and Booked units.

---

## 🚀 Deployment

The application is deployed through Vercel, with Supabase providing backend and database services.

1. Push the code to GitHub.
2. Import the repository into [Vercel](https://vercel.com/new).
3. Configure Supabase environment variables.
4. Deploy the application.
5. Test the live application.

**Live URL:** ADD_YOUR_VERCEL_URL

---

## 🧪 Testing Checklist

- Builder login and project creation.
- Tower creation and unit generation.
- Unit editing and status management.
- Buyer login and project browsing.
- Floor-wise inventory display.
- Unit hold and release.
- Maximum two active holds validation.
- Double-hold prevention.
- Role-based permission checks.
- Responsive layout and production build.

---

## 🚀 Future Improvements

- Advanced project and unit filters.
- Automatic hold expiry.
- Email notifications.
- Inventory analytics and reports.
- Automated testing and accessibility improvements.

---

## 🤖 AI Assistance Disclosure

AI tools were used for development assistance, including application planning, coding support, database design discussions, debugging, UI improvements, and documentation. The final implementation should be reviewed and verified by the developer.

---

## 👨‍💻 Developer & Contact

Aniket Mali 
MCA Graduate | Software Developer

| Contact | Details |
|---|---|
| 📧 Email | [aniketmali0912@gmail.com](mailto:aniketmali0912@gmail.com) |
| 📱 Phone | [+91 8799860186](tel:+918799860186) |
| 💼 LinkedIn | [Connect with me](https://www.linkedin.com/in/aniket-mali09/) |
| 💻 GitHub | [View my GitHub](https://github.com/Aniketm09) |
| 📍 Location | Pune, Maharashtra, India |

---

<p align="center">

**BuildEstate — Simplifying Real Estate Inventory Management.**
**LIVE DEMO:- https://buildestate-inventory.vercel.app/*

Developed with  by **Aniket Mali*

</p>

## 📄 License

Developed for educational and assignment purposes.