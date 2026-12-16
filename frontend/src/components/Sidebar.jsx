import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
    GraduationCap,
    DoorOpen,
    Users,
  BookOpen,
  UsersRound,
  UserRound,
  UserPlus,
  Wallet,
  Settings,
  Settings2,
  ChartColumn,
  Clock,
  Archive,
  FormInput,
  Plug,
  Store,
  TrendingUp,
  ChevronRight,
} from "lucide-react";

import "./Sidebar.css";
import { useTheme } from "../context/useTheme";
import logo from "../assets/tt-logo.jpg";

const educationItems = [
  { name: "Talabalar", path: "/students", icon: Users },
  { name: "Yo‘nalishlar", path: "/directions", icon: BookOpen },
    { name: "Xonalar", path: "/rooms", icon: DoorOpen },
    { name: "Guruhlar", path: "/groups", icon: UsersRound },
  { name: "O‘qituvchilar", path: "/teachers", icon: UserRound },
];

const salesItems = [
  { name: "Lidlar", path: "/leads", icon: UserPlus },
];

const technicalItems = [
  { name: "Arxiv", path: "/archive", icon: Archive },
  { name: "O‘quv sozlamalari", path: "/settings/education", icon: Settings2 },
  { name: "Formalar va chat", path: "/settings/forms", icon: FormInput },
  { name: "Integratsiya va botlar", path: "/settings/integrations", icon: Plug },
  { name: "Market", path: "/market", icon: Store },
];

const mainItems = [
  { name: "Moliya", path: "/finance", icon: Wallet },
  { name: "Sozlamalar", path: "/settings", icon: Settings },
  { name: "Hisobotlar", path: "/reports", icon: ChartColumn },
  { name: "Xodimlar davomati", path: "/attendance", icon: Clock },
];

export default function Sidebar() {
  const { dark } = useTheme();
  const [educationOpen, setEducationOpen] = useState(false);
  const [salesOpen, setSalesOpen] = useState(false);
  const [technicalOpen, setTechnicalOpen] = useState(false);
  const location = useLocation();

  const educationActive = educationItems.some(
    (item) => location.pathname === item.path
  );

  const salesActive = salesItems.some(
    (item) => location.pathname === item.path
  );

  const technicalActive = technicalItems.some(
    (item) => location.pathname === item.path
  );

  const openEducation = () => {
    setSalesOpen(false);
    setTechnicalOpen(false);
    setEducationOpen(true);
  };

  const toggleEducation = () => {
    setSalesOpen(false);
    setTechnicalOpen(false);
    setEducationOpen((value) => !value);
  };

  const openSales = () => {
    setEducationOpen(false);
    setTechnicalOpen(false);
    setSalesOpen(true);
  };

  const toggleSales = () => {
    setEducationOpen(false);
    setTechnicalOpen(false);
    setSalesOpen((value) => !value);
  };

  const openTechnical = () => {
    setEducationOpen(false);
    setSalesOpen(false);
    setTechnicalOpen(true);
  };

  const toggleTechnical = () => {
    setEducationOpen(false);
    setSalesOpen(false);
    setTechnicalOpen((value) => !value);
  };

  const closeMenus = () => {
    setEducationOpen(false);
    setSalesOpen(false);
    setTechnicalOpen(false);
  };

  return (
    <aside className={`sidebar ${dark ? "dark" : ""}`}>
      <img src={logo} alt="Tashkent Topexpert Technikum" draggable={false} className="sidebar-logo" />

      <nav className="sidebar-navigation">
        <NavLink
          to="/dashboard"
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "active" : ""}`
          }
        >
          <LayoutDashboard size={23} />
          <span>Dashboard</span>
        </NavLink>

        <div
          className="education-menu"
          onMouseEnter={openEducation}
          onMouseLeave={() => setEducationOpen(false)}
        >
          <button
            type="button"
            className={`sidebar-link education-trigger ${
              educationOpen || educationActive ? "active" : ""
            }`}
            onClick={toggleEducation}
            aria-expanded={educationOpen}
            aria-haspopup="menu"
          >
            <GraduationCap size={24} />
            <span>O‘quv bo‘limi</span>
            <ChevronRight
              size={14}
              className={`submenu-chevron ${
                educationOpen ? "rotated" : ""
              }`}
            />
          </button>

          {educationOpen && (
            <div className="education-dropdown">
              <div className="dropdown-heading">
                <div className="dropdown-heading-icon">
                  <GraduationCap size={21} />
                </div>

                <div>
                  <h3>O‘quv bo‘limi</h3>
                  <p>Bo‘limni tanlang</p>
                </div>
              </div>

              <div className="dropdown-divider" />

              {educationItems.map((item) => {
                const Icon = item.icon;

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    className={({ isActive }) =>
                      `dropdown-link ${isActive ? "active" : ""}`
                    }
                    onClick={closeMenus}
                  >
                    <span className="dropdown-link-icon">
                      <Icon size={18} />
                    </span>

                    <span>{item.name}</span>

                    <ChevronRight
                      size={15}
                      className="dropdown-link-arrow"
                    />
                  </NavLink>
                );
              })}
            </div>
          )}
        </div>

        <div
          className="sales-menu"
          onMouseEnter={openSales}
          onMouseLeave={() => setSalesOpen(false)}
        >
          <button
            type="button"
            className={`sidebar-link sales-trigger ${
              salesOpen || salesActive ? "active" : ""
            }`}
            onClick={toggleSales}
            aria-expanded={salesOpen}
            aria-haspopup="menu"
          >
            <TrendingUp size={23} />
            <span>Sotuv</span>
            <ChevronRight
              size={14}
              className={`submenu-chevron ${
                salesOpen ? "rotated" : ""
              }`}
            />
          </button>

          {salesOpen && (
            <div className="sales-dropdown">
              <div className="dropdown-heading">
                <div className="dropdown-heading-icon">
                  <TrendingUp size={21} />
                </div>

                <div>
                  <h3>Sotuv</h3>
                  <p>Bo‘limni tanlang</p>
                </div>
              </div>

              <div className="dropdown-divider" />

              {salesItems.map((item) => {
                const Icon = item.icon;

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    className={({ isActive }) =>
                      `dropdown-link ${isActive ? "active" : ""}`
                    }
                    onClick={closeMenus}
                  >
                    <span className="dropdown-link-icon">
                      <Icon size={18} />
                    </span>

                    <span>{item.name}</span>

                    <ChevronRight
                      size={15}
                      className="dropdown-link-arrow"
                    />
                  </NavLink>
                );
              })}
            </div>
          )}
        </div>

        {mainItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
            >
              <Icon size={23} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}

        <div
          className="technical-menu"
          onMouseEnter={openTechnical}
          onMouseLeave={() => setTechnicalOpen(false)}
        >
          <button
            type="button"
            className={`sidebar-link technical-trigger ${
              technicalOpen || technicalActive ? "active" : ""
            }`}
            onClick={toggleTechnical}
            aria-expanded={technicalOpen}
            aria-haspopup="menu"
          >
            <Settings2 size={23} />
            <span>Texnik</span>
            <ChevronRight
              size={14}
              className={`submenu-chevron ${
                technicalOpen ? "rotated" : ""
              }`}
            />
          </button>

          {technicalOpen && (
            <div className="technical-dropdown">
              <div className="dropdown-heading">
                <div className="dropdown-heading-icon">
                  <Settings2 size={21} />
                </div>

                <div>
                  <h3>Texnik</h3>
                  <p>Bo‘limni tanlang</p>
                </div>
              </div>

              <div className="dropdown-divider" />

              {technicalItems.map((item) => {
                const Icon = item.icon;

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    className={({ isActive }) =>
                      `dropdown-link ${isActive ? "active" : ""}`
                    }
                    onClick={closeMenus}
                  >
                    <span className="dropdown-link-icon">
                      <Icon size={18} />
                    </span>

                    <span>{item.name}</span>

                    <ChevronRight
                      size={15}
                      className="dropdown-link-arrow"
                    />
                  </NavLink>
                );
              })}
            </div>
          )}
        </div>
      </nav>
    </aside>
  );
}