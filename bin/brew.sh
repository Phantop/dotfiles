#!/bin/sh
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
curl -fsSL 'https://gerrit.corp.arista.io/plugins/gitiles/ai/ai-tools/+/refs/heads/stable/install.sh?format=TEXT' | base64 -d | bash
sh -c "$(curl -Ls https://raw.githubusercontent.com/jarun/nnn/master/plugins/getplugs)"

brew tap FelixKratz/formulae
brew tap homebrew-zathura/homebrew-zathura
brew trust --formula felixkratz/formulae/borders
brew trust homebrew-zathura/zathura
brew install advancecomp aria2 autojump bash binwalk borders composer coreutils dwarfs fd ffmpeg-full file-formula fish flyctl fzf gh git-absorb go htop httrack imagemagick internetarchive jpegoptim jq mpv mupdf most ncdu neovim nnn oxipng p7zip parallel precomp rename ripgrep-all shellcheck sponge starship stow tig tmux trurl tuc uv watch wget yt-dlp zathura-pdf-mupdf
brew install --cask alt-tab betterdisplay dorso font-roboto font-ubuntu-mono iina kitty linearmouse rectangle
brew services start felixkratz/formulae/borders
go install github.com/ericchiang/pup@latest

mkdir -p "$(brew --prefix zathura)/lib/zathura"
ln -s "$(brew --prefix zathura-pdf-mupdf)/libpdf-mupdf.dylib" "$(brew --prefix zathura)/lib/zathura/libpdf-mupdf.dylib"

stow --no-folding -d ~/.dotfiles -t ~/.config .
~/.dotfiles/bin/config.fish

wget https://github.com/dracula/kitty/raw/master/dracula.conf -P ~/.config/kitty
wget https://github.com/mrzool/bash-sensible/raw/master/sensible.bash -O ~/.bashrc

echo /opt/homebrew/bin/fish | sudo tee -a /etc/shells
sudo chsh -s /opt/homebrew/bin/fish
touch ~/.hushlogin

sudo mkdir -p /Library/Preferences/FeatureFlags/Domain
sudo defaults write /Library/Preferences/FeatureFlags/Domain/TCC AX_TRANSPARENCY_INDICATOR -dict Enabled -bool false

defaults write -g ApplePressAndHoldEnabled -bool false
defaults write -g NSMenuEnableActionImages -bool false
defaults write com.apple.desktopservices DSDontWriteUSBStores -bool true
defaults write com.apple.dock autohide -bool true
defaults write com.apple.dock autohide-delay -float 1000
defaults write com.apple.dock no-bouncing -bool true 
defaults write com.apple.dock persistent-apps -array
defaults write com.apple.dock pinning -string end
defaults write com.apple.finder QuitMenuItem -bool true
killall Dock Finder
