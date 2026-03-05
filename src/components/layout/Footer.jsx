const Footer = () => {
    return (
        <footer className="bg-dgt-dark text-dgt-light py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="text-center md:text-left">
                        <h3 className="text-2xl font-bold tracking-tighter text-white">DGT<span className="text-dgt-orange">.</span></h3>
                        <p className="text-gray-400 mt-2 text-sm">สำนักวิชาศาสตร์และศิลป์ดิจิทัล มหาวิทยาลัยเทคโนโลยีสุรนารี</p>
                    </div>
                    <div className="text-sm text-gray-400">
                        &copy; {new Date().getFullYear()} DGT. All rights reserved.
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
