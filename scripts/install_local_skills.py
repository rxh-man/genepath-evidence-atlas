"""Install only HGVS parsing dependencies, with no database driver or service."""
import subprocess
import sys

if __name__ == "__main__":
    subprocess.run([sys.executable, "-m", "pip", "install", "bioutils==0.6.1", "parsley==1.3", "attrs>=23", "configparser>=5", "requests>=2.31", "beautifulsoup4>=4.12"], check=True)
    subprocess.run([sys.executable, "-m", "pip", "install", "--no-deps", "hgvs==1.5.6"], check=True)
    subprocess.run([sys.executable, "-c", "from hgvs.parser import Parser; Parser().parse_c_posedit('3318T>C')"], check=True)