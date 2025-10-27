const Footer = () => {
    return (
      <>
        <footer className="font-sans tracking-wide bg-black px-8 py-12 text-white text-left">
          <div className="container max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-10">
            {/* Column 1: Company Info */}
            <div>
              <h3 className="text-xl font-bold mb-4">📚 Storybook AI</h3>
              <p className="text-gray-400">
                Your AI-powered platform for creating magical children's books. 
                Seamlessly generate illustrations with Perchance AI, manage projects, 
                and bring your stories to life with professional tools.
              </p>
              <p className="mt-4 text-gray-400">
                © {new Date().getFullYear()} Storybook AI. All rights reserved.
              </p>
            </div>
  
            {/* Column 2: Quick Links */}
            <div>
              <h3 className="text-xl font-bold mb-4">Quick Links</h3>
              <ul className="text-gray-400">
                <li className="mb-3">
                  <a href="#workspace" className="hover:text-white">
                    Project Workspace
                  </a>
                </li>
                <li className="mb-3">
                  <a href="#editor" className="hover:text-white">
                    Story Editor
                  </a>
                </li>
                <li className="mb-3">
                  <a href="#assets" className="hover:text-white">
                    Asset Library
                  </a>
                </li>
                {/* Chrome Extension link removed (deprecated) */}
                <li className="mb-3">
                  <a href="#" className="hover:text-white">
                    Templates
                  </a>
                </li>
              </ul>
            </div>
  
            {/* Column 3: Resources */}
            <div>
              <h3 className="text-xl font-bold mb-4">Resources</h3>
              <ul className="text-gray-400">
                <li className="mb-3">
                  <a href="/QUICKSTART.md" className="hover:text-white">
                    Quick Start Guide
                  </a>
                </li>
                <li className="mb-3">
                  <a href="/idea.md" className="hover:text-white">
                    Feature Roadmap
                  </a>
                </li>
                <li className="mb-3">
                  <a href="https://perchance.org/ai-text-to-image-generator" target="_blank" rel="noopener noreferrer" className="hover:text-white">
                    Perchance AI
                  </a>
                </li>
                <li className="mb-3">
                  <a href="#" className="hover:text-white">
                    Help & Tutorials
                  </a>
                </li>
                <li className="mb-3">
                  <a href="#" className="hover:text-white">
                    Community Forum
                  </a>
                </li>
              </ul>
            </div>
  
            {/* Column 4: Community */}
            <div>
              <h3 className="text-xl font-bold mb-4">Community</h3>
              <p className="text-gray-400 mb-3">
                Join the project community, contribute features, and follow development progress.
              </p>
              <a href="https://github.com/yourusername/kids-storybook" target="_blank" rel="noopener noreferrer" className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg mb-4 inline-block transition">
                ⭐ Star on GitHub
              </a>
              <p className="text-gray-400 text-sm">Chrome extension deprecated & retained for reference.</p>
  
              {/* Social Media Links */}
              <div className="mt-4 flex space-x-4">
                <a href="https://github.com/yourusername/kids-storybook" target="_blank" rel="noopener noreferrer" className="hover:text-white" title="GitHub">
                  <svg
                    className="w-6 h-6 text-gray-400 hover:text-white"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M12 2.04c-5.52 0-10 4.48-10 10 0 4.41 3.6 8.07 8.18 9.85.6.1.82-.25.82-.55v-2c-3.34.75-4.05-1.6-4.05-1.6-.54-1.38-1.32-1.75-1.32-1.75-1.08-.75.08-.75.08-.75 1.18.08 1.8 1.2 1.8 1.2 1.08 1.8 2.76 1.28 3.43 1.07.08-.75.41-1.28.75-1.6-2.67-.33-5.46-1.34-5.46-5.85 0-1.28.47-2.34 1.18-3.2-.1-.33-.5-1.62.1-3.28 0 0 1-.33 3.3 1.2.9-.25 1.8-.34 2.7-.34s1.8.08 2.7.34c2.28-1.53 3.3-1.2 3.3-1.2.58 1.66.18 2.94.1 3.28.72.86 1.18 1.92 1.18 3.2 0 4.51-2.78 5.51-5.48 5.85.43.33.82.94.82 1.92v2.8c0 .3.23.65.82.55C18.4 20.1 22 16.43 22 12.04c0-5.52-4.48-10-10-10z" />
                  </svg>
                </a>
                <a href="#" className="hover:text-white" title="Discord Community">
                  <svg
                    className="w-6 h-6 text-gray-400 hover:text-white"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M20.317 4.37a19.791 19.791 0 00-4.885-1.515.074.074 0 00-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 00-5.487 0 12.64 12.64 0 00-.617-1.25.077.077 0 00-.079-.037A19.736 19.736 0 003.677 4.37a.07.07 0 00-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 00.031.057 19.9 19.9 0 005.993 3.03.078.078 0 00.084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 00-.041-.106 13.107 13.107 0 01-1.872-.892.077.077 0 01-.008-.128 10.2 10.2 0 00.372-.292.074.074 0 01.077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 01.078.01c.12.098.246.198.373.292a.077.077 0 01-.006.127 12.299 12.299 0 01-1.873.892.077.077 0 00-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 00.084.028 19.839 19.839 0 006.002-3.03.077.077 0 00.032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 00-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/>
                  </svg>
                </a>
                <a href="#" className="hover:text-white" title="YouTube Tutorials">
                  <svg
                    className="w-6 h-6 text-gray-400 hover:text-white"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                  </svg>
                </a>
              </div>
            </div>
          </div>
          <hr className="my-10 border-gray-400" />
  
          <div className="flex flex-wrap max-md:flex-col gap-4">
            <ul className="md:flex md:space-x-6 max-md:space-y-2">
              <li>
                  <a
                    href="/SETUP.md"
                    className="hover:text-white text-gray-300 text-sm"
                  >
                    Documentation
                  </a>
              </li>
              <li>
                  <a
                    href="#"
                    onClick={e => e.preventDefault()}
                    className="hover:text-white text-gray-300 text-sm"
                  >
                    Privacy Policy
                  </a>
              </li>
              <li>
                  <a
                    href="#"
                    onClick={e => e.preventDefault()}
                    className="hover:text-white text-gray-300 text-sm"
                  >
                    Open Source
                  </a>
              </li>
              <li>
                  {/* Extension API Docs link removed */}
              </li>
            </ul>
  
            <p className="text-gray-300 text-sm md:ml-auto">
              © {new Date().getFullYear()} Storybook AI. Made with ❤️ for authors & illustrators.
            </p>
          </div>
        </footer>
      </>
    );
  };
  
  export default Footer;
  