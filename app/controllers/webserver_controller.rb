class WebserverController < ApplicationController
  before_action :set_viewer

  def home
    @selected_entries = Covid19.selected_entries
  end

  def set_viewer
    @viewerType = 'ngl'
  end

  def viewer
    render layout: 'webserver'
  end

  def covid19
  end

  def help
  end

  def api
  end

end
