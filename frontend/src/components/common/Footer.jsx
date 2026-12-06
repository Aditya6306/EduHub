import React from "react";
import { FooterLink2 } from "../../data/footer-links";
import { Link } from "react-router-dom";

// Images
import Logo from "../../assets/Logo/Logo-Full-Light.png";

// Icons
import { FaFacebook, FaGoogle, FaTwitter, FaYoutube } from "react-icons/fa";

const BottomFooter = ["Privacy Policy", "Cookie Policy", "Terms"];
const Resources = [
  "Articles",
  "Blog",
  "Chart Sheet",
  "Code challenges",
  "Docs",
  "Projects",
  "Videos",
  "Workspaces",
];
const Plans = ["Paid memberships", "For students", "Business solutions"];
const Community = ["Forums", "Chapters", "Events"];

const Footer = () => {
  return (
    <footer className="border-t border-white/10 bg-[#070B16] text-richblack-300">
      <div className="mx-auto w-11/12 max-w-maxContent py-12 sm:py-16">
        <div className="flex flex-col gap-10 border-b border-white/10 pb-10 lg:flex-row lg:gap-8">
          {/* Section 1 */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:w-1/2 lg:border-r lg:border-white/10 lg:pr-8">
            <div className="col-span-2 flex flex-col gap-4 sm:col-span-1">
              <img src={Logo} alt="Learnify logo" className="w-36 object-contain" />
              <h2 className="text-sm font-semibold uppercase tracking-wider text-richblack-50">
                Company
              </h2>
              <div className="flex flex-col gap-2">
                {["About", "Careers", "Affiliates"].map((ele, i) => (
                  <Link
                    key={i}
                    to={ele.toLowerCase()}
                    className="text-sm text-richblack-300 transition-colors hover:text-[#12D8FA]"
                  >
                    {ele}
                  </Link>
                ))}
              </div>
              <div className="mt-1 flex items-center gap-3 text-base text-richblack-300">
                <a href="#facebook" aria-label="Facebook" className="rounded-lg border border-white/10 p-2 transition-colors hover:border-[#12D8FA]/40 hover:text-white">
                  <FaFacebook />
                </a>
                <a href="#google" aria-label="Google" className="rounded-lg border border-white/10 p-2 transition-colors hover:border-[#12D8FA]/40 hover:text-white">
                  <FaGoogle />
                </a>
                <a href="#twitter" aria-label="Twitter" className="rounded-lg border border-white/10 p-2 transition-colors hover:border-[#12D8FA]/40 hover:text-white">
                  <FaTwitter />
                </a>
                <a href="#youtube" aria-label="YouTube" className="rounded-lg border border-white/10 p-2 transition-colors hover:border-[#12D8FA]/40 hover:text-white">
                  <FaYoutube />
                </a>
              </div>
            </div>

            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-richblack-50">
                Resources
              </h2>
              <div className="mt-3 flex flex-col gap-2">
                {Resources.map((ele, index) => (
                  <Link
                    key={index}
                    to={ele.split(" ").join("-").toLowerCase()}
                    className="text-sm text-richblack-300 transition-colors hover:text-[#12D8FA]"
                  >
                    {ele}
                  </Link>
                ))}
              </div>

              <h2 className="mt-6 text-sm font-semibold uppercase tracking-wider text-richblack-50">
                Support
              </h2>
              <div className="mt-3">
                <Link
                  to="/help-center"
                  className="text-sm text-richblack-300 transition-colors hover:text-[#12D8FA]"
                >
                  Help Center
                </Link>
              </div>
            </div>

            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-richblack-50">
                Plans
              </h2>
              <div className="mt-3 flex flex-col gap-2">
                {Plans.map((ele, index) => (
                  <Link
                    key={index}
                    to={ele.split(" ").join("-").toLowerCase()}
                    className="text-sm text-richblack-300 transition-colors hover:text-[#12D8FA]"
                  >
                    {ele}
                  </Link>
                ))}
              </div>

              <h2 className="mt-6 text-sm font-semibold uppercase tracking-wider text-richblack-50">
                Community
              </h2>
              <div className="mt-3 flex flex-col gap-2">
                {Community.map((ele, index) => (
                  <Link
                    key={index}
                    to={ele.split(" ").join("-").toLowerCase()}
                    className="text-sm text-richblack-300 transition-colors hover:text-[#12D8FA]"
                  >
                    {ele}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Section 2 */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:w-1/2 lg:pl-4">
            {FooterLink2.map((ele, i) => (
              <div key={i}>
                <h2 className="text-sm font-semibold uppercase tracking-wider text-richblack-50">
                  {ele.title}
                </h2>
                <div className="mt-3 flex flex-col gap-2">
                  {ele.links.map((link, index) => (
                    <Link
                      key={index}
                      to={link.link}
                      className="text-sm text-richblack-300 transition-colors hover:text-[#12D8FA]"
                    >
                      {link.title}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-8 flex flex-col items-center justify-between gap-4 text-sm text-richblack-400 sm:flex-row">
          <div className="flex flex-wrap items-center justify-center gap-y-2">
            {BottomFooter.map((ele, i) => (
              <div
                key={i}
                className={`${
                  BottomFooter.length - 1 === i ? "" : "border-r border-white/10"
                } px-3 first:pl-0`}
              >
                <Link
                  to={ele.split(" ").join("-").toLowerCase()}
                  className="transition-colors hover:text-richblack-50"
                >
                  {ele}
                </Link>
              </div>
            ))}
          </div>

          <div className="text-center text-richblack-300">
            Made with ❤️ EduHub · Learnify © 2026
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
