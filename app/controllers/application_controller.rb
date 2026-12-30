class ApplicationController < ActionController::Base
  # Prevent CSRF attacks by raising an exception.
  # For APIs, you may want to use :null_session instead.
  require 'net/http'

  SAFE_IDENTIFIER = /\A\w[\w.:,\-]*\z/
  IDENTIFIER_PARAMS = %i[name path pdb pdbId file acc gene transcript type uniprot_acc rand id job_id]

  before_action :reject_unsafe_identifiers

  def reject_unsafe_identifiers
    values = IDENTIFIER_PARAMS.map { |key| params[key] }.reject(&:blank?)
    head :bad_request unless values.all? { |value| value.to_s.match?(SAFE_IDENTIFIER) }
  end
  private :reject_unsafe_identifiers

  # protect_from_forgery with: :exception

 unless Rails.env.development?
    rescue_from Exception do |exception|
      render_403(exception)
    end
 end

  def render_403(exception)
    if request.format != :js
      @error_short = exception.message
      @error_message = "\n\nEXCEPTION\n"+exception.message+"\n"+exception.backtrace.join("\n")+"\nEND exception\n\n"
      logger.warn( @error_message )
      respond_to do |format|
        format.html { render template: 'errors/global_exception', layout: "layouts/webserver", status: 500 }
        format.all { render nothing: true, status: 500 }
      end
    end
  end

end
