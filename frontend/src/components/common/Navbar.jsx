import React, { useEffect, useState } from 'react'
import logo from "../../assets/Logo/learnify-logo.png"
import { Link, useLocation, matchPath } from 'react-router-dom'
import { NavbarLinks } from "../../data/navbar-links"
import { BsChevronDown } from "react-icons/bs"
import { categories } from '../../services/apis'
import { apiConnector } from '../../services/apiconnector'

import { AiOutlineShoppingCart, AiOutlineMenu, AiOutlineClose } from 'react-icons/ai'
import { ProfileDropdown } from '../core/ProfileDropdown'
import { useSelector } from 'react-redux'
import { ACCOUNT_TYPE } from '../../utils/constants'

export const Navbar = () => {
  const { token } = useSelector((state) => state.auth);
  const { user } = useSelector((state) => state.profile);
  const { totalItems } = useSelector((state) => state.cart);

  const [loading, setLoading] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileCatalogOpen, setMobileCatalogOpen] = useState(false);

  const location = useLocation();
  const matchRoute = (route) => {
    if (!route) return false;
    return matchPath({ path: route }, location.pathname);
  };
  const [subLinks, setSubLinks] = useState([]);

  const fetchSublinks = async () => {
    setLoading(true);
    try {
      const res = await apiConnector("GET", categories.CATEGORIES_API);
      setSubLinks(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      console.log("could not fetch Categories.", err);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchSublinks();
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setMobileCatalogOpen(false);
  }, [location.pathname]);

  return (
    <header
      className={`sticky top-0 z-50 border-b border-white/10 backdrop-blur-xl transition-all duration-200 ${
        location.pathname !== "/" ? "bg-richblack-800/95" : "bg-richblack-900/80"
      }`}
    >
      <div className="mx-auto flex h-16 w-11/12 max-w-maxContent items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex shrink-0 items-center">
          <img
            src={logo}
            alt="Learnify"
            className="h-8 w-auto object-contain sm:h-10"
          />
        </Link>

        {/* Desktop Navigation links */}
        <nav className="hidden md:block">
          <ul className="flex items-center gap-x-7 text-sm font-medium text-richblack-25">
            {NavbarLinks.map((link, index) => (
              <li key={index}>
                {link.title === "Catalog" ? (
                  <div
                    className={`group relative flex cursor-pointer items-center gap-1.5 py-2 transition-colors hover:text-cyan-300 ${
                      matchRoute("/catalog/:catalogName")
                        ? "text-yellow-50"
                        : "text-richblack-25"
                    }`}
                  >
                    <p>{link.title}</p>
                    <BsChevronDown className="text-xs transition-transform duration-200 group-hover:rotate-180" />
                    <div className="invisible absolute left-1/2 top-full z-[1000] mt-2 flex w-[240px] -translate-x-1/2 translate-y-2 flex-col rounded-xl border border-white/10 bg-richblack-800/95 p-3 text-richblack-25 opacity-0 shadow-2xl backdrop-blur-xl transition-all duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 lg:w-[280px]">
                      {loading ? (
                        <p className="py-2 text-center text-xs text-richblack-200">Loading...</p>
                      ) : subLinks.length > 0 ? (
                        subLinks.map((subLink) => (
                          <Link
                            to={`/catalog/${subLink.categoryName
                              .split(" ")
                              .join("-")
                              .toLowerCase()}`}
                            className="rounded-lg px-3 py-2.5 text-sm transition-colors hover:bg-white/10 hover:text-yellow-50"
                            key={subLink.categoryId}
                          >
                            <p>{subLink.categoryName}</p>
                          </Link>
                        ))
                      ) : (
                        <p className="py-2 text-center text-xs text-richblack-300">No Categories Found</p>
                      )}
                    </div>
                  </div>
                ) : (
                  <Link to={link?.path}>
                    <p
                      className={`py-2 transition-colors hover:text-yellow-50 ${
                        matchRoute(link?.path)
                          ? "font-semibold text-yellow-50"
                          : "text-richblack-25"
                      }`}
                    >
                      {link.title}
                    </p>
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </nav>

        {/* Desktop Login / Signup / Dashboard */}
        <div className="hidden items-center gap-x-3 md:flex">
          {user && user?.role !== ACCOUNT_TYPE.INSTRUCTOR && (
            <Link to="/dashboard/cart" className="relative rounded-lg p-2 transition-colors hover:bg-white/5">
              <AiOutlineShoppingCart className="text-xl text-richblack-100" />
              {totalItems > 0 && (
                <span className="absolute -right-0.5 -top-0.5 grid h-5 w-5 place-items-center rounded-full bg-yellow-50 text-center text-[11px] font-bold text-richblack-900">
                  {totalItems}
                </span>
              )}
            </Link>
          )}
          {token === null && (
            <Link to="/login">
              <button className="rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-richblack-50 transition-all hover:border-white/30 hover:bg-white/10">
                Log in
              </button>
            </Link>
          )}
          {token === null && (
            <Link to="/signup">
              <button className="rounded-lg bg-gradient-to-r from-[#1FA2FF] to-[#06D6A0] px-4 py-2 text-sm font-semibold text-richblack-900 shadow-lg shadow-[#1FA2FF]/20 transition-all hover:brightness-110">
                Sign up
              </button>
            </Link>
          )}
          {token !== null && <ProfileDropdown />}
        </div>

        {/* Mobile actions */}
        <div className="flex items-center gap-3 md:hidden">
          {user && user?.role !== ACCOUNT_TYPE.INSTRUCTOR && (
            <Link to="/dashboard/cart" className="relative p-1.5">
              <AiOutlineShoppingCart className="text-2xl text-richblack-100" />
              {totalItems > 0 && (
                <span className="absolute -right-1 -top-1 grid h-4 w-4 place-items-center rounded-full bg-yellow-50 text-[10px] font-bold text-richblack-900">
                  {totalItems}
                </span>
              )}
            </Link>
          )}
          {token !== null && <ProfileDropdown />}
          <button
            type="button"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-richblack-100 transition-colors hover:bg-white/10"
          >
            {mobileMenuOpen ? <AiOutlineClose size={20} /> : <AiOutlineMenu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-white/10 bg-richblack-900/95 px-5 py-5 backdrop-blur-xl md:hidden">
          <nav className="flex flex-col gap-2">
            {NavbarLinks.map((link, index) => (
              <div key={index}>
                {link.title === "Catalog" ? (
                  <div className="rounded-xl border border-white/5 bg-white/[0.03]">
                    <button
                      type="button"
                      onClick={() => setMobileCatalogOpen((prev) => !prev)}
                      className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-medium text-richblack-25"
                    >
                      <span>{link.title}</span>
                      <BsChevronDown
                        className={`text-xs transition-transform duration-200 ${
                          mobileCatalogOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {mobileCatalogOpen && (
                      <div className="flex flex-col gap-1 border-t border-white/5 px-3 py-2">
                        {loading ? (
                          <p className="px-2 py-1.5 text-xs text-richblack-300">Loading...</p>
                        ) : subLinks.length > 0 ? (
                          subLinks.map((subLink) => (
                            <Link
                              key={subLink.categoryId}
                              to={`/catalog/${subLink.categoryName
                                .split(" ")
                                .join("-")
                                .toLowerCase()}`}
                              className="rounded-lg px-2 py-2 text-sm text-richblack-100 hover:bg-white/5 hover:text-yellow-50"
                            >
                              {subLink.categoryName}
                            </Link>
                          ))
                        ) : (
                          <p className="px-2 py-1.5 text-xs text-richblack-300">No Categories Found</p>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  <Link
                    to={link?.path}
                    className={`block rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                      matchRoute(link?.path)
                        ? "bg-white/10 text-yellow-50"
                        : "text-richblack-25 hover:bg-white/5"
                    }`}
                  >
                    {link.title}
                  </Link>
                )}
              </div>
            ))}
          </nav>

          {token === null && (
            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/10 pt-4">
              <Link to="/login">
                <button className="w-full rounded-xl border border-white/15 bg-white/5 py-2.5 text-sm font-medium text-richblack-50">
                  Log in
                </button>
              </Link>
              <Link to="/signup">
                <button className="w-full rounded-xl bg-gradient-to-r from-[#1FA2FF] to-[#06D6A0] py-2.5 text-sm font-semibold text-richblack-900">
                  Sign up
                </button>
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
